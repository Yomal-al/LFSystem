import { Link } from "react-router-dom";
import {
  ArrowRight,
  PackageSearch,
  Search
} from "lucide-react";
import "../assets/LandingPage.css";
import returnMomentArt from "../assets/svg/return-moment.svg";
import handOff from "../assets/svg/handoff.svg";
import stepPostArt from "../assets/svg/step-post.svg";
import stepMatchArt from "../assets/svg/step-match.svg";
import stepReturnArt from "../assets/svg/step-return.svg";
import stepThanksArt from "../assets/svg/step-thanks.svg";
import { useEffect, useRef, useState } from "react";
import LandingNav from "../components/LandingNav";

const steps = [
  {
    number: "01",
    art: stepPostArt,
    alt: "A woman uploads a photo of her lost keys from her phone",
    title: "Post a missing item",
    copy: "Add a clear photo, then say what the item looks like and when you lost it. Your report goes on the community board, where people nearby can spot it.",
  },
  {
    number: "02",
    art: stepMatchArt,
    alt: "A man finds the keys he is holding in the lost items list on his phone",
    title: "Check for a match",
    copy: "Found something? Look through the open reports and compare the photo, description and date with what you have. A small detail, like a key tag, can confirm it.",
  },
  {
    number: "03",
    art: stepReturnArt,
    alt: "The owner and the finder agree on the phone where and when to meet",
    title: "Arrange its return",
    copy: "Talk it through before you meet. Ask about a detail only the owner would know, then agree on a time and a busy public place for the handover.",
  },
  {
    number: "04",
    art: stepThanksArt,
    alt: "The owner gives the finder a wrapped gift",
    title: "Say a little thanks",
    copy: "Once the item is safely back, the owner can choose to send the finder a small gift. It is always optional, and a kind word counts too.",
  },
];

function BrandMark() {
  return (
      <span className="lf-brand-mark" aria-hidden="true">
      <svg viewBox="0 0 120 120" focusable="false">
        <rect x="10" y="10" width="100" height="100" rx="22" fill="#fff" />
        <g fill="#0B0E14">
          <polygon points="36,34 48,34 38,74 62,74 59,86 24,86" />
          <polygon points="54,34 94,34 91,45 51,45" />
          <polygon points="49,53 77,53 74,64 46,64" />
          <polygon points="83,53 93,53 85,86 65,86 68,74 78,74" />
        </g>
      </svg>
    </span>
  );
}

export default function LandingPage() {
  const [activeStep, setActiveStep] = useState(0);
  const stepRunwayRef = useRef<HTMLDivElement>(null);
  const stepStageRef = useRef<HTMLDivElement>(null);
  const stepCardRefs = useRef<(HTMLLIElement | null)[]>([]);

  // Ties the four cards to the scroll position, forwards and backwards.
  // --slide: 0 = off to the right, 1 = in place. --depth: cards lying on top.
  // The CSS ignores both for reduced motion and very short screens.
  useEffect(() => {
    const runway = stepRunwayRef.current;
    const stage = stepStageRef.current;
    if (!runway || !stage) return;

    let frame = 0;
    let stageTop = 0;
    let travel = 1;
    const measure = () => {
      stageTop = parseFloat(getComputedStyle(stage).top) || 0;
      travel = Math.max(1, runway.offsetHeight - stage.offsetHeight);
    };
    const update = () => {
      frame = 0;
      const progress = Math.max(0, Math.min(1, (stageTop - runway.getBoundingClientRect().top) / travel));
      const position = progress * (steps.length - 1);

      const slides = steps.map((_, index) => {
        if (index === 0) return 1;
        // Each card slides for 70% of its turn, then rests so it can be read.
        const raw = Math.max(0, Math.min(1, (position - (index - 1) - 0.15) / 0.7));
        return raw * raw * (3 - 2 * raw);
      });

      slides.forEach((slide, index) => {
        const card = stepCardRefs.current[index];
        if (!card) return;
        const depth = slides.slice(index + 1).reduce((total, value) => total + value, 0);
        card.style.setProperty("--slide", slide.toFixed(4));
        card.style.setProperty("--depth", depth.toFixed(4));
      });
      setActiveStep(slides.filter((slide) => slide > 0.5).length - 1);
    };
    const requestUpdate = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    const observer = new ResizeObserver(() => {
      measure();
      requestUpdate();
    });
    observer.observe(runway);
    observer.observe(stage);

    measure();
    update();
    window.addEventListener("scroll", requestUpdate, { passive: true });
    return () => {
      window.removeEventListener("scroll", requestUpdate);
      observer.disconnect();
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
      <div className="lf-landing">
        <a className="lf-skip-link" href="#lf-main">Skip to content</a>



        <LandingNav />
        <main id="lf-main">
          <section className="lf-hero" aria-labelledby="lf-hero-title">
            <div className="lf-hero-grid" aria-hidden="true" />
            <div className="lf-hero-inner">
              <div className="lf-hero-copy">

                <h1 id="lf-hero-title">
                  Lost it?
                  <br />
                  <span>Let’s get it home.</span>
                </h1>
                <p className="lf-hero-description">
                  Post a missing-item report, or check the community board to see what others are looking for.
                  LFS brings both together in one simple web app.
                </p>

                <div className="lf-hero-actions">
                  <Link className="lf-button lf-button-primary" to="/signup">
                    <PackageSearch aria-hidden="true" size={18} />
                    Report a missing item
                    <ArrowRight aria-hidden="true" size={17} />
                  </Link>
                  <Link className="lf-button lf-button-secondary" to="/community">
                    <Search aria-hidden="true" size={18} />
                    Check the community board
                  </Link>
                </div>


              </div>

              <div className="lf-hero-visual">
                <img
                    className="lf-handoff-art"
                    src={returnMomentArt}
                    width={680}
                    height={444}
                    alt="Two neighbours meeting as a found item is returned"
                />
              </div>
            </div>
          </section>

          <section className="lf-how" id="how-it-works" aria-labelledby="lf-how-title">
            <svg className="lf-how-wave-pattern" viewBox="0 0 1440 900" preserveAspectRatio="none" aria-hidden="true" focusable="false">
              <path className="lf-how-wave-fill-one" d="M0 145 C150 62 307 67 455 143 S758 227 900 145 S1192 68 1440 143 V365 C1288 297 1124 308 975 372 S653 442 497 372 S162 307 0 382Z" />
              <path className="lf-how-wave-fill-two" d="M0 535 C161 455 313 465 470 534 S778 616 926 535 S1210 461 1440 530 V760 C1285 693 1128 706 974 765 S651 838 489 767 S161 704 0 774Z" />
              <path className="lf-how-wave-line" d="M0 158 C150 75 307 80 455 156 S758 240 900 158 S1192 81 1440 156" />
              <path className="lf-how-wave-line" d="M0 548 C161 468 313 478 470 547 S778 629 926 548 S1210 474 1440 543" />
            </svg>
            <div className="lf-how-inner">
              <div className="lf-step-runway lf-step-runway-manual lf-step-runway-slide" ref={stepRunwayRef}>
                <div className="lf-step-stage" ref={stepStageRef} role="region" aria-labelledby="lf-how-title">
                  <div className="lf-section-heading">
                    <h2 id="lf-how-title">Four steps to bring it home.</h2>
                    <br/>

                  </div>

                  <div className="lf-step-status">
                    <div></div>
                    <br/>
                    <br/>
                    <div className="lf-step-progress" aria-hidden="true">
                      {steps.map(({ number }, index) => (
                          <span className={index <= activeStep ? "lf-progress-active" : ""} key={number} />
                      ))}
                    </div>
                  </div>

                  <div className="lf-step-carousel">
                    <svg className="lf-step-art" viewBox="0 0 1200 520" aria-hidden="true" focusable="false">
                      <path className="lf-step-art-grid" d="M36 0v520M92 0v520M1148 0v520M1204 0v520M0 58h1200M0 462h1200" />
                      <path className="lf-step-art-route" d="M-10 360c68-4 76-78 139-74s76 34 128 0 36-80 93-90" />
                      <path className="lf-step-art-route lf-step-art-route-soft" d="M1210 140c-72 8-83 65-143 62s-66-40-120-15-41 68-93 82" />
                      <circle className="lf-step-art-node" cx="129" cy="286" r="8" />
                      <circle className="lf-step-art-node" cx="1021" cy="187" r="7" />
                      <circle className="lf-step-art-node lf-step-art-node-gold" cx="1128" cy="201" r="8" />
                      <path className="lf-step-art-pin" d="M105 92c0-11 9-20 20-20s20 9 20 20c0 16-20 38-20 38s-20-22-20-38Z" />
                      <circle className="lf-step-art-pin-dot" cx="125" cy="92" r="5" />
                    </svg>
                    <ol className="lf-steps" aria-label="The four steps to return a lost item">
                      {steps.map(({ number, art, alt, title, copy }, index) => (
                          <li
                              className="lf-step lf-step-active"
                              key={number}
                              ref={(node) => { stepCardRefs.current[index] = node; }}
                          >
                            <div className="lf-step-copy">
                              <span className="lf-step-number">{number}</span>
                              <h3>{title}</h3>
                              <p>{copy}</p>
                            </div>
                            <img className="lf-step-scene" src={art} alt={alt} width={680} height={428} />
                          </li>
                      ))}
                    </ol>
                  </div>
                  <br/>
                  <p className={activeStep < steps.length - 1 ? "lf-scroll-hint" : "lf-scroll-hint lf-scroll-hint-done"} aria-hidden="true">
                    <span>↓</span> Scroll to see the next step
                  </p>
                </div>
              </div>
            </div>
          </section>
          <div className="lf-wave-divider" aria-hidden="true">
            <svg viewBox="0 0 1440 170" preserveAspectRatio="none" focusable="false">
              <path
                  className="lf-wave-light"
                  d="M0 76 C138 30 244 34 360 76 C488 122 594 116 720 74 C851 31 958 40 1080 82 C1200 124 1317 109 1440 57 V170 H0Z"
              />
              <path
                  className="lf-wave-mid"
                  d="M0 101 C148 64 265 69 389 106 C517 145 626 143 747 103 C868 63 987 69 1110 108 C1231 147 1341 130 1440 96 V170 H0Z"
              />
              <path
                  className="lf-wave-deep"
                  d="M0 128 C147 94 264 98 391 132 C518 166 634 163 754 129 C881 94 1001 99 1125 134 C1242 166 1351 152 1440 124 V170 H0Z"
              />
              <path
                  className="lf-wave-amber"
                  d="M0 111 C148 74 265 79 389 116 C517 155 626 153 747 113 C868 73 987 79 1110 118 C1231 157 1341 140 1440 106"
              />
            </svg>
          </div>
          <div className="lf-community-band">
            <section className="lf-community" id="community" aria-labelledby="lf-community-title">
              <div className="lf-community-copy">
                <h2 id="lf-community-title">Good people help things find their way back.</h2>


              </div>
              <div className="lf-community-points">
                <div className="lf-hero-visual">
                  <img
                      className="lf-handoff-art"
                      src={handOff}
                      alt="Two neighbours meeting as a found item is returned"
                  />

                </div>
                <Link className="lf-community-link" to="/signup">
                  Join your community <ArrowRight aria-hidden="true" size={16} />
                </Link>

              </div>
            </section>
          </div>

          <section className="lf-final-cta" aria-labelledby="lf-final-title">
            <div>
              <br/>
              <br/>
              <br/>
              <h2 id="lf-final-title">Ready to help your community?</h2>
              <p>Create an account to post a missing item or check reports from your neighbors.</p>
            </div>
            <Link className="lf-button lf-button-primary lf-final-button" to="/signup">
              Create an account <ArrowRight aria-hidden="true" size={17} />
            </Link>
          </section>
          <section className="lf-faq" id="faq" aria-labelledby="lf-faq-title">
            <div className="lf-faq-inner">
              <h2 id="lf-faq-title">A few things you may be wondering.</h2>

              <div className="lf-faq-list">
                <details>
                  <summary>How do I report an item I have lost?</summary>
                  <p>Create an account, then share a short description and the details that could help someone recognise your item. A clear photo can help too.</p>
                </details>
                <details>
                  <summary>What should I do if I find someone else’s item?</summary>
                  <p>Check the community board for a missing-item report that could match. Keep a few identifying details private so the owner can verify the item is theirs.</p>
                </details>
                <details>
                  <summary>Is a thank-you gift required?</summary>
                  <p>No. A thank-you gift is optional and LFS does not process gifts. Any gift arrangement is separate from LFS and should happen only after the item is returned.</p>
                </details>
                <details>
                  <summary>Can I use LFS on my phone?</summary>
                  <p>Yes. LFS is a web app, so you can use it in a browser on a phone, tablet, or computer. There is no separate mobile app to install.</p>
                </details>
              </div>
            </div>
          </section>
        </main>

        <footer className="lf-footer" id="about-us" aria-label="About LFS and site links">
          <div className="lf-footer-main">
            <div className="lf-footer-about">
              <Link className="lf-footer-brand" to="/"><BrandMark /><span>LFS</span></Link>
              <p>A lost-and-found community, right in your browser.</p>
            </div>

            <nav className="lf-footer-nav" aria-label="Footer navigation">
              <h2>Explore</h2>
              <a href="#lf-main">Home</a>
              <a href="#how-it-works">How it works</a>
              <a href="#faq">Frequently asked questions</a>
              <a href="#community">Our community</a>
            </nav>

            <div className="lf-footer-account">
              <h2>Your account</h2>
              <Link to="/login">Log in</Link>
              <Link to="/signup">Create an account</Link>
            </div>
          </div>

          <div className="lf-footer-bottom">
            <span>© {new Date().getFullYear()} LFS. All rights reserved.</span>
            <span>Helping lost things find their way home.</span>
          </div>
        </footer>
      </div>
  );
}









