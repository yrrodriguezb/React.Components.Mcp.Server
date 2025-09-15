import React from 'react';
import { Button } from '@/components/Button';

export const ButtonExample: React.FC = () => {
  return (
    <div>
      <h2>Button Examples</h2>
      <Button variant="primary" size="large">
        Primary Button
      </Button>
      <Button variant="secondary" size="medium">
        Secondary Button
      </Button>
      <Button variant="danger" size="small">
        Danger Button
      </Button>
    </div>
  );
};