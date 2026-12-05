import { useEffect, useState } from "react";

import { collection, onSnapshot, query, where } from "firebase/firestore";

import { firestore } from "../libs/InitFirebase";
import { THREADS, toThread } from "../libs/threadStore";

/**
 * 処理待ち（update: true）の登録を購読するHOOK
 * @returns {Object<string, object>} 動画ID → 登録
 */
export function usePendingThreads() {
  const [pending, setPending] = useState({});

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

  return pending;
}
