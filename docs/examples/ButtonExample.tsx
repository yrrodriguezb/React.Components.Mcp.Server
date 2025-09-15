---
title: Button Example
type: example
tags: [button, form, interactive]
component: Button
---

import React from 'react';
import { Button } from 'react-components';

export default function ButtonExample() {
  const handleClick = (variant: string) => {
    alert(`${variant} button clicked!`);
  };

  return (
    <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
      <Button
        variant="primary"
        onClick={() => handleClick('Primary')}
      >
        Primary Button
      </Button>

      <Button
        variant="secondary"
        onClick={() => handleClick('Secondary')}
      >
        Secondary Button
      </Button>

      <Button
        variant="danger"
        onClick={() => handleClick('Danger')}
      >
        Danger Button
      </Button>

      <Button
        variant="primary"
        size="small"
        onClick={() => handleClick('Small')}
      >
        Small Button
      </Button>

      <Button
        variant="primary"
        size="large"
        onClick={() => handleClick('Large')}
      >
        Large Button
      </Button>

      <Button
        variant="primary"
        disabled
        onClick={() => handleClick('Disabled')}
      >
        Disabled Button
      </Button>
    </div>
  );
}