# LFS landing page

A responsive, web-only landing page that follows the LFS sign-up theme. It includes the shared sticky navigation, a one-time four-step scroll intro that becomes a normal static card layout, a soft wave background behind the how-it-works section, FAQs, and a dark footer.

## Files

- LandingPage.tsx — landing page, one-time scroll intro, static step cards, FAQ, and footer.
- LandingPage.css — responsive page styles, section colors, wave and route artwork, scroll stage, and static step layout.
- LandingNav.tsx and LandingNav.css — sticky top navigation with an accessible mobile menu, section links, and account links.
- return-moment.svg and handoff.svg — artwork imported from the frontend SVG assets.

## Install in the frontend

Copy the files to these locations:

- LandingPage.tsx → frontend/LFS/src/pages/LandingPage.tsx
- LandingNav.tsx → frontend/LFS/src/components/LandingNav.tsx
- LandingPage.css → frontend/LFS/src/assets/LandingPage.css
- LandingNav.css → frontend/LFS/src/components/LandingNav.css

Keep return-moment.svg and handoff.svg in frontend/LFS/src/assets/svg/. The landing page imports them from that existing folder after it is placed in src/pages. LandingNav.tsx uses the existing frontend/LFS/src/assets/logo.svg.

App.tsx already routes / to LandingPage, so no routing change is needed while that route remains in place.

## Page behavior

The first visit uses the pinned scroll sequence to show the four how-it-works steps. After step four, the completion is stored under lfs-how-scroll-completed and the section changes to a normal static grid; later visits open directly in that layout. Reduced-motion users also see the static grid.

The FAQ explains the current web app flow. LFS does not create found-item reports or process gifts; a thank-you gift is optional and arranged separately between people. LFS is a web app; there is no separate mobile app flow.

The primary action opens sign-up. The secondary action opens sign-in so account holders can reach the community board.