# ProductShelf

A production-grade React Native (Expo) app for managing up to 5 products — each with a name, photo, and price. Built as a technical case study for YipOnline Limited by Temiloluwa Daniel Adebayo.

## Stack

- **Framework:** Expo SDK 53 (managed workflow)
- **Language:** TypeScript (strict mode — zero `any` types)
- **Navigation:** Expo Router v4 (file-based routing)
- **State:** React Context API + useReducer
- **Animations:** React Native Reanimated 3
- **Gestures:** React Native Gesture Handler
- **Storage:** AsyncStorage (persists across app restarts)
- **Fonts:** Outfit (Google Fonts)
- **Notifications:** expo-notifications (local, no server required)
- **Haptics:** expo-haptics

## Setup

```bash
# 1. Install dependencies
npm install

# 2. Start the development server
npx expo start

# 3. Scan QR code with Expo Go app (Android/iOS)
#    OR press 'a' for Android emulator / 'i' for iOS simulator
```

> **Notifications:** Use a **physical device** for full notification testing.
> Local notifications work in Expo Go on physical devices.
> On an emulator, the in-app banner works; the OS notification tray entry may not appear.

## Features

- Add up to 5 products (name, photo, price — all required)
- Swipe left on any product card to reveal a delete action
- Animated progress bar shows current product count (violet → gold → red)
- System notification fires when the 5th product is added
- In-app banner slides down and auto-dismisses after 3.5 seconds
- Products persist across app restarts via AsyncStorage
- Full permission handling for camera and photo library

## Project Structure

```
ProductShelf/
├── app/
│   ├── _layout.tsx        Root layout — fonts, notifications, providers
│   ├── index.tsx          Home screen (product list)
│   └── add-product.tsx    Add product modal
│
├── src/
│   ├── constants/         Colors, typography, layout tokens
│   ├── context/           ProductContext (state + reducer)
│   ├── types/             TypeScript interfaces
│   ├── hooks/             useNotifications, useProducts
│   ├── components/
│   │   ├── ui/            Button, Input, SafeScreen, LimitBanner
│   │   ├── product/       ProductCard, ProductList, LimitBar, EmptyState
│   │   └── form/          PhotoPicker, PriceInput
│   └── utils/             storage, validation, formatters
```

## Architecture Notes

See [TECHNICAL_WALKTHROUGH.md](./TECHNICAL_WALKTHROUGH.md) for a full engineering walkthrough covering state design, notification implementation, animation system, and persistence strategy.
