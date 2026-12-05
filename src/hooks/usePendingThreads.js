import { useEffect, useMemo, useState } from "react";

import { collection, getDoc, onSnapshot, query, where } from "firebase/firestore";
import { equalTo, onValue, orderByChild, query as rtdbQuery, ref } from "firebase/database";

import { firestore, realtimedb } from "../libs/InitFirebase";
import { THREADS, threadDoc, toThread } from "../libs/threadStore";

/**
 * 処理待ち（update: true）の登録を購読するHOOK
 * @returns {Object<string, object>} 動画ID → 登録
 */
export function usePendingThreads() {
  const [pending, setPending] = useState({});
  // 移行の間のつなぎ: Realtime Database にだけある処理待ち
  const [legacyPending, setLegacyPending] = useState({});
  // Realtime Database の処理待ちが Firestore にもあるか（あれば Firestore が新しい）
  const [inFirestore, setInFirestore] = useState({});

  useEffect(() => {
    const q = query(collection(firestore, THREADS), where("update", "==", true));
    return onSnapshot(
      q,
      (snapshot) => {
        const data = {};
        snapshot.forEach((d) => {
          data[d.id] = toThread(d.data());
        });
        setPending(data);
      },
      (error) => console.error("Failed to subscribe pending threads:", error)
    );
  }, []);

  useEffect(() => {
    const q = rtdbQuery(ref(realtimedb, "thread"), orderByChild("update"), equalTo(true));
    return onValue(
      q,
      (snapshot) => setLegacyPending(snapshot.val() || {}),
      (error) => console.error("Failed to subscribe legacy pending threads:", error)
    );
  }, []);

  useEffect(() => {
    const unknown = Object.keys(legacyPending).filter((id) => !(id in pending) && !(id in inFirestore));
    if (unknown.length === 0) return;
    let cancelled = false;
    Promise.all(unknown.map(async (id) => [id, (await getDoc(threadDoc(id))).exists()]))
      .then((entries) => {
        if (!cancelled) setInFirestore((prev) => ({ ...prev, ...Object.fromEntries(entries) }));
      })
      .catch((error) => console.error("Failed to check legacy pending threads:", error));
    return () => {
      cancelled = true;
    };
  }, [legacyPending, pending, inFirestore]);

  return useMemo(() => {
    const merged = {};
    for (const [id, thread] of Object.entries(legacyPending)) {
      if (inFirestore[id] === false) merged[id] = thread;
    }
    return { ...merged, ...pending };
  }, [legacyPending, pending, inFirestore]);
}
