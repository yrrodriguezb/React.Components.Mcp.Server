---
title: Card Component
type: component
tags: [ui, container, layout]
---

# Card Component

A flexible container component for grouping related content.

## Props

- `title`: string (optional)
- `variant`: 'default' | 'elevated' | 'outlined'
- `padding`: 'small' | 'medium' | 'large'
- `children`: ReactNode

## Usage

```tsx
import { Card } from 'react-components';

<Card title="Card Title" variant="elevated">
  <p>Card content goes here...</p>
</Card>
```

## Variants

### Default
Basic card with subtle background.

### Elevated
Card with shadow for more prominence.

### Outlined
Card with border instead of background.