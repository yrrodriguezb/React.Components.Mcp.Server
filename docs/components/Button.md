---
title: Button Component
type: component
tags: [ui, interactive, button]
---

# Button Component

A reusable button component with various styles and states.

## Props

- `variant`: 'primary' | 'secondary' | 'danger'
- `size`: 'small' | 'medium' | 'large'
- `disabled`: boolean
- `onClick`: () => void

## Usage

```tsx
import { Button } from 'react-components';

<Button variant="primary" size="medium" onClick={() => console.log('clicked')}>
  Click me
</Button>
```

## Variants

### Primary Button
Used for main actions in a form or dialog.

### Secondary Button
Used for secondary actions.

### Danger Button
Used for destructive actions like delete.