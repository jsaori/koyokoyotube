# KoyoKoyoTube (こよつべMk-II)

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![React](https://img.shields.io/badge/React-18.2.0-61DAFB?logo=react)
![Version](https://img.shields.io/badge/version-1.1.0-green.svg)

非公式こんこよサイト

[サイトURL](https://koyokoyotube.web.app)

## ビルド方法

### 環境変数の設定

```env
REACT_APP_FIREBASE_APIKEY=
REACT_APP_FIREBASE_DOMAIN=
REACT_APP_FIREBASE_DATABASE_URL=
REACT_APP_FIREBASE_PROJECT_ID=
REACT_APP_FIREBASE_STORAGE_BUCKET=
REACT_APP_FIREBASE_SENDER_ID=
REACT_APP_FIREBASE_APP_ID=
REACT_APP_FIREBASE_MEASUREMENT_ID=
REACT_APP_RECAPTCHA_SITE_KEY=
```

Vite でビルドします。REACT_APP_ で始まる変数は公開設定としてビルド時に埋め込まれます。

`REACT_APP_RECAPTCHA_SITE_KEY` は App Check（reCAPTCHA）のサイトキーで、本番のビルド（`npm run build`）のときだけ使います。開発サーバーでは App Check を初期化しません。

### ビルドコマンド

```bash
npm ci
npm start
npm run build
```

## デプロイ

`master` にマージ（push）すると、GitHub Actions（`.github/workflows/firebase-deploy.yml`）が検証（`npm audit` / `npm test` / `npm run build`）を行い、成功した場合に Firebase へデプロイします。PR では検証だけを行い、デプロイはしません。

- デプロイするもの：`firebase deploy --only hosting,firestore:rules,storage,database`
  - Hosting：`build/`
  - セキュリティルール：`firestore.rules`（Firestore）、`storage.rules`（Cloud Storage のバケット `koyokoyotube.appspot.com`）、`database.rules.json`（Realtime Database のインスタンス `koyokoyotube-default-rtdb`）
  - Firestore はルールだけをデプロイします。インデックスはこのリポジトリで管理していないので、`firestore:indexes` は使いません。
  - ルールはこのリポジトリが正本です。コンソールで直接書き換えると、次のデプロイで上書きされます。
- 認証：Workload Identity 連携（鍵ファイルは使いません）
  - プロバイダ：`projects/324746794599/locations/global/workloadIdentityPools/github-actions/providers/koyokoyotube`（このリポジトリの `refs/heads/master` だけを受け付けます）
  - サービスアカウント：`koyokoyotube-deploy@koyokoyotube.iam.gserviceaccount.com`
  - どちらもリポジトリ変数 `GCP_WORKLOAD_IDENTITY_PROVIDER` / `GCP_DEPLOY_SERVICE_ACCOUNT` に登録しています
- デプロイ用サービスアカウントには、Hosting とセキュリティルール 3 種のデプロイに要る権限だけを与えています。API を有効化する権限はないので、Firebase CLI が使う API はプロジェクトの側で有効にしてあります。
- GCP のインフラ（Workload Identity 連携、デプロイ用サービスアカウントとその権限、API の有効化、バケットやデータベースの入れ物など）は、別の非公開リポジトリ（`yamayo-c/gcp-infra`）が Terraform で管理しています。gcloud やコンソールで直接は変えません。デプロイの対象を増やすなどで権限や API が足りなくなったときは、先にそちらを変えて反映してから、このリポジトリを変えます。
- Storage のバケットは `firebase.json` に明示しています（既定のバケットを Firebase CLI に問い合わせさせないため。問い合わせには別の権限が要ります）。

### データ

- 実況スレの登録は Firestore の `threads/{動画ID}`、動画の報告は `reports` に書きます（`src/libs/threadStore.js`。ルールは `firestore.rules`）。登録は Cloud Functions（koyokoyofunctions）が処理します。
- 以前は Realtime Database の `thread`・`report` に書いていました（2026-12 に Firestore へ移行）。Realtime Database のデータは戻すときのために残してあり、ルールでサイトからの読み書きを止めています。

### 手動デプロイ

プロジェクトの権限を持つアカウントでログインした Firebase CLI から実行します。

```bash
npm run build
firebase deploy --only hosting,firestore:rules,storage,database --project koyokoyotube
```

ルールだけを確かめるときは `--dry-run` を付けます（構文とコンパイルの確認だけで、反映はしません）。
