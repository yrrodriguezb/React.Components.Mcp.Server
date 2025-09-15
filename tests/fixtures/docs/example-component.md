---
title: "Button Component"
description: "A reusable button component with multiple variants"
tags: ["component", "ui", "button"]
---

# Button Component

The Button component provides a flexible and accessible way to trigger actions in your React application.

## Props

- `variant`: "primary" | "secondary" | "danger"
- `size`: "small" | "medium" | "large"
- `disabled`: boolean
- `onClick`: () => void

## Usage

```tsx
import { Button } from '@/components/Button';

function App() {
  return (
    <Button variant="primary" size="medium" onClick={() => alert('Clicked!')}>
      Click me
    </Button>
  );
}
```