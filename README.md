# Expo Shopify Storefront Starter

An Android and iOS Expo Router storefront starter for Shopify test shops. It
uses Expo SDK 56, `expo-image`, `expo-web-browser` for native checkout, and Shopify's official
`@shopify/storefront-api-client`.

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Connect Shopify

   Copy `.env.example` to `.env.local` and fill in your test shop values:

   ```bash
   EXPO_PUBLIC_SHOPIFY_STORE_DOMAIN=your-test-shop.myshopify.com
   EXPO_PUBLIC_SHOPIFY_STOREFRONT_ACCESS_TOKEN=your-public-storefront-access-token
   EXPO_PUBLIC_SHOPIFY_API_VERSION=2026-04
   ```

   Use a Storefront API public access token. Do not put an Admin API token in
   this mobile app.

3. Start the app

   ```bash
   npx expo start
   ```

Open the app on:

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can also start a platform directly:

```bash
npm run android
npm run ios
```

The starter shows a demo catalog until Shopify env values are configured. Once
connected, the Shop tab loads products from the Storefront API and the Bag tab
creates a Shopify cart, then opens the returned checkout URL.

## Shopify setup

In Shopify, install the Headless channel or create a custom storefront, then
generate a Storefront API public access token with product and cart permissions.
The Storefront API is public-client friendly for storefront experiences; keep
Admin API credentials on a server only.

## Project files

- `src/lib/shopify.ts`: Storefront API client, product query, cart creation.
- `src/lib/cart-context.tsx`: Shared cart state for Shop and Bag tabs.
- `src/lib/mock-products.ts`: Demo catalog used before Shopify is connected.
- `src/app/index.tsx`: Shop screen.
- `src/app/explore.tsx`: Bag and checkout screen.

### Other setup steps

- To set up ESLint for linting, run `npx expo lint`, or follow our guide on ["Using ESLint and Prettier"](https://docs.expo.dev/guides/using-eslint/)
- If you'd like to set up unit testing, follow our guide on ["Unit Testing with Jest"](https://docs.expo.dev/develop/unit-testing/)
- Learn more about the TypeScript setup in this template in our guide on ["Using TypeScript"](https://docs.expo.dev/guides/typescript/)

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Expo development builds](https://docs.expo.dev/develop/development-builds/introduction/): Build native development clients for Android and iOS.

## Join the community

Join the Expo community.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.
