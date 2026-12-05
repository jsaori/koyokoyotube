# CLAUDE.md

## GitHub

- このリポジトリのオーナーは `jsaori`。PC の手元の作業コピーでは、`gh` と git のリモート操作（fetch / pull / push）を `jsaori` アカウントで行う。
- このプロジェクトのスレッド（claude.ai のプロジェクト）では、共同編集者（write）の `yamayo-c` として clone・push・PR の作成をする。PR の作成者も `yamayo-c` になる。
- `master` への push（PR のマージを含む）で、本番デプロイ（Firebase Hosting とセキュリティルール 3 種）が走る（`.github/workflows/firebase-deploy.yml`）。ドキュメントだけの変更でもデプロイされる。

## インフラ（GCP）

- GCP プロジェクト `koyokoyotube` のインフラは、非公開のリポジトリ `yamayo-c/gcp-infra` が Terraform で持つ（2026-12-05 に取り込み済み。root は gcp-infra の `projects/koyokoyotube/`）。持つのは、プロジェクトと API、SA と IAM（このリポジトリのデプロイ用 SA `koyokoyotube-deploy` とその権限を含む）、Workload Identity 連携（リポジトリごとのプロバイダ）、バケット（CORS を含む）、Firestore の DB と毎日のバックアップ、Realtime Database のインスタンス、Secret の入れ物、Pub/Sub、Cloud Scheduler、Artifact Registry、予算、Firebase のプロジェクト・Web アプリ・Hosting のサイト。手順と決まりは gcp-infra の AGENTS.md と `docs/`。
- このリポジトリが持つのは、Hosting の中身とセキュリティルール 3 種（`firestore.rules`・`storage.rules`・`database.rules.json`）。Functions は koyokoyofunctions、Cloud Run の `koyokoyoimages` は koyokoyoimages のリポジトリが持つ。GA4 などは手作業のままで、ブラウザ用の API キーはどこで持つか決めていない。
- 権限やリソースを変える・足すとき（デプロイの対象を増やして権限や API が足りないときを含む）は、gcp-infra の PR → gcp-infra の CI の apply → このリポジトリの PR の順に進める。
- gcloud・コンソールで、その場しのぎに作らない・変えない・権限を足さない（一時的に付けて外すのも同じ）。読むだけの gcloud と、このリポジトリが持つもの（Hosting とルールのデプロイ）はよい。
