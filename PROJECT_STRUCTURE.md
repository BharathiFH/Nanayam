# Nanayam Project Structure

This document describes the new, improved project structure for the Nanayam financial management app.

## 📁 Directory Structure

```
src/
├── assets/              # Static assets (images, fonts, etc.)
├── components/          # Reusable UI components
│   ├── Button.tsx
│   ├── Input.tsx
│   ├── Card.tsx
│   ├── LoadingSpinner.tsx
│   └── index.ts         # Barrel export
├── config/              # Configuration files
│   └── firebase.ts      # Firebase configuration constants
├── constants/           # App-wide constants
│   └── index.ts        # Colors, spacing, font sizes, etc.
├── context/             # React Context providers (for future use)
├── hooks/               # Custom React hooks
│   ├── useAuth.ts
│   ├── useTransactions.ts
│   ├── useTransactionStats.ts
│   └── index.ts         # Barrel export
├── locales/             # Internationalization files
│   ├── en.json
│   ├── hi.json
│   ├── ta.json
│   └── i18n.ts
├── navigation/          # Navigation configuration
│   ├── AppNavigator.tsx
│   └── types.ts
├── screens/             # Screen components
│   ├── LoginScreen.tsx
│   ├── DashboardScreen.tsx
│   ├── TransactionsListScreen.tsx
│   ├── AddEditTransactionScreen.tsx
│   └── SettingsScreen.tsx
├── services/            # Business logic and API services
│   ├── firebase.ts      # Firebase initialization
│   ├── authService.ts   # Authentication service
│   ├── transactionService.ts  # Transaction CRUD operations
│   ├── exportService.ts # Data export functionality
│   └── index.ts         # Barrel export
├── types/               # TypeScript type definitions
│   └── index.ts
└── utils/               # Utility functions
    ├── formatters.ts    # Currency, date formatting
    ├── validators.ts    # Input validation
    └── index.ts         # Barrel export
```

## 🏗️ Architecture Overview

### Components (`src/components/`)
Reusable UI components that follow a consistent design system:
- **Button**: Customizable button with variants (primary, secondary, outline, danger)
- **Input**: Text input with label and error handling
- **Card**: Container component for consistent card styling
- **LoadingSpinner**: Loading indicator component

### Hooks (`src/hooks/`)
Custom React hooks for shared logic:
- **useAuth**: Manages authentication state
- **useTransactions**: Fetches and manages transaction data
- **useTransactionStats**: Calculates income, expense, and balance statistics

### Services (`src/services/`)
Business logic separated from UI:
- **authService**: Google Sign-In and authentication
- **transactionService**: CRUD operations for transactions
- **exportService**: Export transactions to Excel/CSV

### Navigation (`src/navigation/`)
Navigation configuration separated from App.tsx:
- **AppNavigator**: Main navigation component with conditional routing based on auth state

### Types (`src/types/`)
TypeScript type definitions for:
- Transaction
- User
- Navigation parameters
- Root stack param list

### Constants (`src/constants/`)
Centralized constants for:
- Colors
- Spacing
- Font sizes
- Border radius
- Transaction types
- Export formats
- Supported languages

### Utils (`src/utils/`)
Utility functions:
- **formatters**: Currency and date formatting
- **validators**: Input validation logic

## 🔄 Key Improvements

1. **Separation of Concerns**: Business logic separated from UI components
2. **Reusability**: Common components and hooks can be easily reused
3. **Type Safety**: Comprehensive TypeScript types throughout
4. **Maintainability**: Clear folder structure makes it easy to find and modify code
5. **Scalability**: Structure supports future growth and new features
6. **Consistency**: Centralized constants ensure consistent styling and behavior

## 📝 Usage Examples

### Using a Component
```typescript
import { Button, Input, Card } from '../components';

<Button title="Click me" onPress={handlePress} variant="primary" />
```

### Using a Hook
```typescript
import { useAuth, useTransactions } from '../hooks';

const { user, loading } = useAuth();
const { transactions } = useTransactions();
```

### Using a Service
```typescript
import { signInWithGoogle } from '../services/authService';
import { createTransaction } from '../services/transactionService';
```

### Using Constants
```typescript
import { COLORS, SPACING, FONT_SIZES } from '../constants';
```

## 🚀 Future Enhancements

The new structure makes it easy to add:
- New screens and components
- Additional services (e.g., analytics, notifications)
- Context providers for global state
- More utility functions
- Additional hooks for shared logic

