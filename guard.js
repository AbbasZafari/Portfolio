// Clickjacking guard: the admin panel must never run inside someone else's frame.
if (window.top !== window.self) { document.documentElement.innerHTML = ''; throw new Error('framed'); }
