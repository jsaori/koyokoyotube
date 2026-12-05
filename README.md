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
```

Vite でビルドします。REACT_APP_ で始まる変数は公開設定としてビルド時に埋め込まれます。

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
- デプロイ用サービスアカウントの権限（プロジェクト）：
  - `roles/firebasehosting.admin`：Hosting のデプロイ。Firebase CLI が最初に確認する `firebase.projects.get` もこのロールに含まれます。
  - `roles/serviceusage.serviceUsageConsumer`：Firebase CLI が API の呼び出しにプロジェクトを指定し（`serviceusage.services.use`）、API が有効かを確認する（`serviceusage.services.get`）ため。
  - `roles/firebaserules.admin`：Firestore と Cloud Storage のルールのデプロイ（ruleset の作成とコンパイル確認、release の更新。ruleset の数が上限に達したときは Firebase CLI が古い ruleset を消します）。
  - カスタムロール `koyokoyoDatabaseData`（`firebasedatabase.instances.get` / `firebasedatabase.instances.update` のみ）：Realtime Database のルールのデプロイ。インスタンスの情報を取得し、`/.settings/rules.json` を書き込みます。Realtime Database にはルールだけを書き換える権限がなく、データの書き込みと同じ `firebasedatabase.instances.update` が要ります。このロールは koyokoyofunctions の実行アカウント（`koyokoyofunctions-runtime`）と共用なので、権限を変えるときは両方への影響を確かめます。
- デプロイ用アカウントには API を有効化する権限を与えていません。Firebase CLI が使う API は、あらかじめプロジェクトで有効にしておきます。
- Storage のバケットは `firebase.json` に明示しています（既定のバケットを Firebase CLI に問い合わせさせないため。問い合わせには別の権限が要ります）。

### 手動デプロイ

プロジェクトの権限を持つアカウントでログインした Firebase CLI から実行します。

```bash
npm run build
firebase deploy --only hosting,firestore:rules,storage,database --project koyokoyotube
```

ルールだけを確かめるときは `--dry-run` を付けます（構文とコンパイルの確認だけで、反映はしません）。
