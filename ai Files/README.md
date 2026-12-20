# LFS landing page

A responsive, web-only landing page that follows the LFS sign-up theme. It includes the shared sticky navigation, a light/dark toggle, a four-step sequence that advances with normal page scrolling, FAQs, and a dark footer.

## Files

- LandingPage.tsx — landing page, theme state, scroll-driven steps, FAQ, and footer.
- LandingPage.css — responsive page styles, section colors, scroll stage, and reduced-motion fallback.
- LandingNav.tsx and LandingNav.css — sticky top navigation with accessible mobile menu, section links, theme toggle, and account links.
- return-moment.svg and handoff.svg — artwork imported from the frontend SVG assets.

## Install in the frontend

Copy the files to these locations:

- LandingPage.tsx → frontend/LFS/src/pages/LandingPage.tsx
- LandingNav.tsx → frontend/LFS/src/pages/LandingNav.tsx
- LandingPage.css → frontend/LFS/src/assets/LandingPage.css
- LandingNav.css → frontend/LFS/src/pages/LandingNav.css

Keep return-moment.svg and handoff.svg in frontend/LFS/src/assets/svg/. The landing page imports them from that existing folder after it is placed in src/pages. LandingNav.tsx uses the existing frontend/LFS/src/assets/logo.svg.

App.tsx already routes / to LandingPage, so no routing change is needed while that route remains in place.

## Page behavior

The four how-it-works cards advance as visitors scroll through the pinned section. Scrolling remains native, and after step four the page continues into the community content. With reduced motion enabled, all four steps appear in a normal accessible list.

The FAQ explains the current web app flow. LFS does not create found-item reports or process gifts; a thank-you gift is optional and arranged separately between people. Theme choice is stored under lfs-landing-theme in local storage.

The primary action opens sign-up. The secondary action opens sign-in so account holders can reach the community board. LFS is a web app; there is no separate mobile app flow.
