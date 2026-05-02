# ProductShelf — Technical Case Study Walkthrough

*By Temiloluwa Daniel Adebayo*

---

## 1. Overview & Problem Statement

ProductShelf is a React Native application that lets a merchant manage up to five products, each with a name, photo, and price. The product limit is a deliberate constraint rather than a technical limitation — it creates a focused, high-fidelity UX problem: how do you communicate a hard cap gracefully without frustrating the user? My answer was a layered notification system (OS-level notification + in-app animated banner + animated progress bar + disabled state on the add button), so the user receives feedback through multiple channels without feeling blindsided. Every architectural decision flows from the same root principle: the experience should feel as polished as a production app shipping to the Play Store, not a weekend demo.

---

## 2. Architecture Decision: Context API vs Redux

The first question I asked was whether this app needed Redux. It does not. Redux earns its complexity when you have multiple slices of unrelated state, middleware requirements (thunks, sagas, RTK Query), or a team of engineers who need strict action traceability through dev tools. ProductShelf has one entity — `Product` — and four actions. Introducing Redux would mean adding four packages (`@reduxjs/toolkit`, `react-redux`, configuring a store, and writing slice boilerplate) to solve a problem that `useReducer` handles in 30 lines.

The signals that *would* make Redux the right choice: if this app added authentication state (separate slice), a cart (separate slice), or server-sync requirements (RTK Query). At that point, the cross-slice coordination and middleware pipeline justify the overhead. For the current scope, Context + `useReducer` demonstrates the same architectural thinking — centralized state, pure reducer, action types, immutable updates — without the noise. I consider it a sign of engineering maturity to *not* reach for the heavy tool when the lightweight one is correct.

---

## 3. State Shape & Reducer Design

```typescript
// src/types/index.ts
export type ProductAction =
  | { type: 'LOAD_PRODUCTS'; payload: Product[] }
  | { type: 'ADD_PRODUCT'; payload: Product }
  | { type: 'DELETE_PRODUCT'; payload: string }
  | { type: 'SET_LOADING'; payload: boolean };

// src/context/ProductContext.tsx — the guard clause
case 'ADD_PRODUCT':
  if (state.products.length >= MAX_PRODUCTS) return state;
  return { ...state, products: [action.payload, ...state.products] };
```

The `ProductAction` union type is exhaustive and discriminated — TypeScript narrows each `case` branch to its exact payload type. The `default: return state` branch in the reducer is not a fallthrough; it is an explicit contract that unrecognized actions are a no-op rather than an error.

The guard clause in `ADD_PRODUCT` enforces the product limit at the state machine level. This means the invariant holds even if a caller bypasses the `canAddMore` check in the UI — the reducer is the single source of truth. Defense in depth.

Persistence lives in a `useEffect` that watches `state.products` rather than inside the `addProduct` action creator. The reason is sequencing: if I write to AsyncStorage inside the action creator, I am persisting the *intended* state before the reducer has accepted it. By watching `state.products`, I persist only what the reducer has actually committed. This is especially important for the guard clause — if a race condition somehow fires `addProduct` twice, the reducer rejects the second call and the persisted value reflects reality.

---

## 4. Notification Implementation

```typescript
// src/hooks/useNotifications.ts

// Module-level handler — registered once at import time, not inside any component
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,   // SDK 53 field — replaces deprecated shouldShowAlert
    shouldShowList: true,
  }),
});

export async function setupNotifications(): Promise<void> {
  // Android 13+: channel MUST exist before permission request
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('productshelf', {
      name: 'ProductShelf Alerts',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#7C3AED',
    });
  }
  // ... permission request follows
}
```

Three implementation details matter here. First: on Android 13+, the notification channel must be created *before* the permission request dialog appears. If you call `requestPermissionsAsync` with no channel defined, the OS has nowhere to route the grant and may silently decline. Creating the channel first is mandatory for correct behavior on modern Android.

Second: the `setNotificationHandler` call is at module evaluation time — outside any component. If it were inside a component, it could be called multiple times (on re-renders) or might not be registered by the time a notification arrives early in the app lifecycle.

Third: in `app/index.tsx`, a `useRef` tracks the previous product count so the limit notification fires exactly once — when count transitions from 4 to 5 — not on every render while count happens to be 5. Local notifications are the correct choice here because this app has no backend; there is nothing to push from.

---

## 5. Animation System

```typescript
// ProductCard — entrance animation
entering={FadeInDown.springify().stiffness(200).damping(18)}

// LimitBanner — slide-down reveal
translateY.value = withSpring(0, { stiffness: 200, damping: 22 });

// LimitBar — animated fill width
fillWidth.value = withSpring(target, { stiffness: 180, damping: 20 });
```

I chose Reanimated 3 over React Native's built-in `Animated` API for one fundamental reason: Reanimated runs animations on the UI thread via JSI, which means they are not blocked by JavaScript execution. With the legacy `Animated` API, a heavy JS operation (like an AsyncStorage write) can cause animation frames to drop. Reanimated's `withSpring`, `withTiming`, and `withRepeat` worklets execute natively, producing 60fps animations regardless of JS thread load.

For the swipe-to-delete interaction, I used `ReanimatedSwipeable` from `react-native-gesture-handler`. This is the correct component for this pattern — it integrates with Gesture Handler's native touch responder system, so swipes and scrolls are correctly disambiguated without needing manual gesture coordination.

---

## 6. Data Persistence Strategy

AsyncStorage is the right persistence layer for this use case. Products are user-owned, device-local data — there is no sharing requirement, no multi-device sync, and no server to authenticate against. AsyncStorage provides durable key-value storage that survives app restarts without any network dependency.

The persistence layer is typed end-to-end: `saveProducts` accepts `Product[]` and `loadProducts` returns `Product[]`, with runtime validation (`Array.isArray`) guarding against corrupted storage. If the storage read fails, `loadProducts` returns an empty array rather than throwing — the app renders the empty state and the user can start fresh. Graceful degradation over hard failure.

---

## 7. What I'd Build Next

Given more time and a real backend, I would extend ProductShelf in the following directions:

**API integration with a PHP backend.** The `addProduct` and `deleteProduct` action creators are already `async` — wiring them to a REST endpoint is additive, not a rewrite. I would introduce an `apiClient` module and keep the optimistic UI updates that already exist.

**Product categories and search.** The current `Product` type would gain a `categoryId` field. The home screen header would gain a search bar with debounced filtering over `state.products`.

**Inventory tracking.** A `stockCount: number` field on `Product` and a new `UPDATE_STOCK` action. The product card would render a stock badge and a stepper control.

**Analytics dashboard.** A second tab showing total catalogue value (sum of prices), average price, and category distribution — implemented as derived state from the existing `products` array, no new data model required.

**Cloud image storage.** Currently images are stored as local file URIs that become invalid after the app reinstalls. Production would upload images to Cloudinary or S3 on product creation and store the remote URL instead.

---

## 8. Technical Specification

| Dimension     | Choice                              |
|---------------|-------------------------------------|
| Framework     | Expo SDK 53 (managed workflow)      |
| Language      | TypeScript (strict mode)            |
| State         | Context API + useReducer            |
| Storage       | AsyncStorage                        |
| Animation     | Reanimated 3 + Gesture Handler      |
| Images        | expo-image-picker                   |
| Notifications | expo-notifications (local)          |
| Haptics       | expo-haptics                        |
| Fonts         | Outfit (Google Fonts via expo-google-fonts) |
| Navigation    | Expo Router v4 (file-based)         |
| Icons         | @expo/vector-icons (MaterialCommunityIcons + Ionicons) |

---

*ProductShelf was built to demonstrate production-grade React Native engineering: strict TypeScript, Reanimated 3 animations, clean state architecture, graceful error handling, and a design system that would hold up in a Play Store listing.*
