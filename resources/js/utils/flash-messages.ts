import { toast } from '@/components/custom-toast';
import { router } from '@inertiajs/react';

// Function to display flash messages as toasts
let lastFlashMessage = '';
let lastFlashTime = 0;
let isSetup = false;

export function setupFlashMessages() {
  if (isSetup) return;
  isSetup = true;
  
  // Display initial flash messages
  const page = (window as any).page;
  if (page?.props?.flash) {
    displayFlashMessages(page.props.flash);
  }
  if (page?.props?.errors && !!page?.props?.store) {
    displayValidationErrors(page.props.errors);
  }

  // Listen for navigation events to display new flash messages
  router.on('success', (event) => {
    const flash = event.detail.page.props.flash;
    const errors = event.detail.page.props.errors;
    if (flash) {
      // Add a small delay to ensure the page has updated
      setTimeout(() => {
        displayFlashMessages(flash);
      }, 150);
    }
    const isStorefront = !!event.detail.page.props.store;
    if (errors && isStorefront) {
      setTimeout(() => {
        displayValidationErrors(errors);
      }, 150);
    }
  });
  
  // Also listen for finish events (for form submissions)
  router.on('finish', (event) => {
    const page = (window as any).page;
    if (page?.props?.flash) {
      setTimeout(() => {
        displayFlashMessages(page.props.flash);
      }, 150);
    }
    if (page?.props?.errors && !!page?.props?.store) {
      setTimeout(() => {
        displayValidationErrors(page.props.errors);
      }, 150);
    }
  });
}

function displayFlashMessages(flash: any) {
  if (!flash) return;
  
  const now = Date.now();
  
  if (flash.success) {
    const message = flash.success;
    if (message !== lastFlashMessage || now - lastFlashTime > 2000) {
      toast.success(message, { duration: 4000 });
      lastFlashMessage = message;
      lastFlashTime = now;
    }
  }
  
  if (flash.error) {
    const message = flash.error;
    if (message !== lastFlashMessage || now - lastFlashTime > 2000) {
      toast.error(message, { duration: 5000 });
      lastFlashMessage = message;
      lastFlashTime = now;
    }
  }
  
  if (flash.warning) {
    const message = flash.warning;
    if (message !== lastFlashMessage || now - lastFlashTime > 2000) {
      toast.error(message, { duration: 5000 });
      lastFlashMessage = message;
      lastFlashTime = now;
    }
  }
  
  if (flash.info) {
    const message = flash.info;
    if (message !== lastFlashMessage || now - lastFlashTime > 2000) {
      toast.success(message, { duration: 4000 });
      lastFlashMessage = message;
      lastFlashTime = now;
    }
  }
}

export function displayValidationErrors(errors: any) {
  if (!errors || Object.keys(errors).length === 0) return;
  
  const now = Date.now();
  const firstErrorKey = Object.keys(errors)[0];
  const message = errors[firstErrorKey];
  
  if (message && (message !== lastFlashMessage || now - lastFlashTime > 2000)) {
    toast.error(message, { duration: 5000 });
    lastFlashMessage = message;
    lastFlashTime = now;
  }
}