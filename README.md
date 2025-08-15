Clone the repository locally and run
```bash
yarn install  #or npm install
```
to download all dependency and apply patches. `yarn` is the recommended package manager.

Once installed, you can run any of the following commands:
```bash
yarn dev    #Start development server
yarn build  #Build the project
yarn start  #Start a server with the built project
```

_______________
For testing inside of MiniPay, [it's recommended to use `ngrok`](https://docs.celo.org/build/build-on-minipay/prerequisites/ngrok-setup) to create a tunnel from your local network into a https address, as MiniPay doesn't allow unencrypted connections even in development mode.