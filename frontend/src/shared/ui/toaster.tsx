import { Toaster as Sonner } from 'sonner';

export function Toaster() {
  return (
    <Sonner
      richColors
      closeButton
      theme="light"
      position="top-right"
      toastOptions={{
        classNames: {
          toast: 'font-medium',
        },
      }}
    />
  );
}
