import { Link } from "react-router-dom";
import {
  ArrowRight,
  Check,
  Gift,
  HandHeart,
  MapPin,
  PackageSearch,
  Search,
  ShieldCheck
} from "lucide-react";
import "../assets/LandingPage.css";
import returnMomentArt from "../assets/svg/return-moment.svg";
import handOff from "../assets/svg/handoff.svg";
import { useEffect, useRef, useState } from "react";
import LandingNav from "./LandingNav";

const steps = [
  {
    number: "01",
    icon: PackageSearch,
    title: "Post a missing item",
    copy: "Share a clear photo and the details people need to recognise what went missing.",
  },
  {
    number: "02",
    icon: Search,
    title: "Check for a match",
    copy: "Look through open reports and see if one matches something you have found.",
  },
  {
    number: "03",
    icon: ShieldCheck,
    title: "Arrange its return",
    copy: "Confirm the details together and plan a safe handover.",
  },
  {
    number: "04",
    icon: Gift,
    title: "Say a little thanks",
    copy: "After the item is returned, the owner may send a gift.",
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
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    if (typeof window === "undefined") return "light";
    try {
      return window.localStorage.getItem("lfs-landing-theme") === "dark" ? "dark" : "light";
    } catch {
      return "light";
    }
  });
  const [activeStep, setActiveStep] = useState(0);
  const [isReducedMotion, setIsReducedMotion] = useState(false);
  const stepRunwayRef = useRef<HTMLDivElement>(null);
  const stepStageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncPreference = () => setIsReducedMotion(motionPreference.matches);
    syncPreference();
    motionPreference.addEventListener("change", syncPreference);
    return () => motionPreference.removeEventListener("change", syncPreference);
  }, []);

  useEffect(() => {
    if (isReducedMotion) {
      setActiveStep(0);
      return;
    }

    const runway = stepRunwayRef.current;
    if (!runway) return;

    let frame = 0;
    const updateStepFromScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        const stageHeight = stepStageRef.current?.offsetHeight ?? window.innerHeight;
        const travel = Math.max(1, runway.offsetHeight - stageHeight);
        const progress = Math.max(0, Math.min(1, -runway.getBoundingClientRect().top / travel));
        const nextStep = Math.min(steps.length - 1, Math.floor(progress * steps.length));
        setActiveStep((current) => current === nextStep ? current : nextStep);
      });
    };

    window.addEventListener("scroll", updateStepFromScroll, { passive: true });
    window.addEventListener("resize", updateStepFromScroll);
    updateStepFromScroll();
    return () => {
      window.removeEventListener("scroll", updateStepFromScroll);
      window.removeEventListener("resize", updateStepFromScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [isReducedMotion]);

  function toggleTheme() {
    const nextTheme = theme === "light" ? "dark" : "light";
    setTheme(nextTheme);
    try {
      window.localStorage.setItem("lfs-landing-theme", nextTheme);
    } catch {
      // Keep the in-page theme toggle usable when storage is unavailable.
    }
  }
  return (
      <div className="lf-landing" data-theme={theme}>
        <a className="lf-skip-link" href="#lf-main">Skip to content</a>



        <LandingNav theme={theme} onToggleTheme={toggleTheme} />
        <main id="lf-main">
          <section className="lf-hero" aria-labelledby="lf-hero-title">
            <div className="lf-hero-grid" aria-hidden="true" />
            <div className="lf-hero-inner">
              <div className="lf-hero-copy">
                <p className="lf-eyebrow">
                  <span className="lf-eyebrow-dot" aria-hidden="true" />
                  Lost &amp; found, made a little easier
                </p>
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
                  <Link className="lf-button lf-button-secondary" to="/login">
                    <Search aria-hidden="true" size={18} />
                    Check the community board
                  </Link>
                </div>


              </div>

              <div className="lf-hero-visual">
                <div className="lf-map-pin lf-map-pin-one" aria-hidden="true" />
                <div className="lf-map-pin lf-map-pin-two" aria-hidden="true" />
                <div className="lf-art-halo" aria-hidden="true" />
                <img
                    className="lf-handoff-art"
                    src={returnMomentArt}
                    alt="Two neighbours meeting as a found item is returned"
                />

                <article className="lf-example-card" aria-label="Example community post">

                  <div className="lf-example-content">
                  <span className="lf-example-icon" aria-hidden="true">
                    <Search size={17} />
                  </span>
                    <div>
                      <h2>Keys with a blue tag</h2>
                      <p><MapPin aria-hidden="true" size={13} /> Near the library entrance</p>
                    </div>
                  </div>
                  <div className="lf-example-status"><Check aria-hidden="true" size={13} /> Open report</div>
                </article>

                <div className="lf-kindness-note">
                  <span className="lf-kindness-icon"><HandHeart aria-hidden="true" size={16} /></span>
                  <span><strong>Found with care.</strong><br />Returned with a thank-you.</span>
                </div>
              </div>
            </div>
          </section>

          <section className="lf-how" id="how-it-works" aria-labelledby="lf-how-title">
            <div className="lf-how-inner">
              <div className="lf-step-runway" ref={stepRunwayRef}>
                <div className="lf-step-stage" ref={stepStageRef} role="region" aria-labelledby="lf-how-title">
                  <div className="lf-section-heading">
                    <p className="lf-eyebrow"><span className="lf-eyebrow-dot" aria-hidden="true" />Simple from start to finish</p>
                    <h2 id="lf-how-title">Four steps to bring it home.</h2>
                  </div>

                  <div className="lf-step-status">
                    <p className="lf-step-count" aria-live="polite" aria-atomic="true">
                      Step <strong>{String(activeStep + 1).padStart(2, "0")}</strong> of {String(steps.length).padStart(2, "0")}
                    </p>
                    <p className="lf-step-count-static">Four simple steps</p>
                    <div className="lf-step-progress" aria-hidden="true">
                      {steps.map(({ number }, index) => (
                        <span className={index <= activeStep ? "lf-progress-active" : ""} key={number} />
                      ))}
                    </div>
                  </div>

                  <ol className="lf-steps" aria-label="The four steps to return a lost item">
                    {steps.map(({ number, icon: Icon, title, copy }, index) => (
                      <li
                        className={index === activeStep ? "lf-step lf-step-active" : "lf-step"}
                        key={number}
                        aria-hidden={!isReducedMotion && index !== activeStep}
                        aria-current={!isReducedMotion && index === activeStep ? "step" : undefined}
                      >
                        <div className="lf-step-top">
                          <span className="lf-step-icon"><Icon aria-hidden="true" size={24} strokeWidth={1.8} /></span>
                          <span className="lf-step-number">{number}</span>
                        </div>
                        <h3>{title}</h3>
                        <p>{copy}</p>
                      </li>
                    ))}
                  </ol>

                  <p className="lf-scroll-hint"><span aria-hidden="true">↓</span> Scroll to see the next step</p>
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
          <section className="lf-community" id="community" aria-labelledby="lf-community-title">
            <div className="lf-community-copy">
              <p className="lf-eyebrow lf-eyebrow-light"><span className="lf-eyebrow-dot" aria-hidden="true" />The nice part</p>
              <h2 id="lf-community-title">Good people help things find their way back.</h2>
              <p>
                LFS brings the person who lost an item and the person who found it
                into one simple place. Once it’s safely returned, an optional gift
                lets the owner say thanks.
              </p>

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

          <section className="lf-final-cta" aria-labelledby="lf-final-title">
            <div>
              <p className="lf-eyebrow">A little help goes a long way</p>
              <h2 id="lf-final-title">Ready to help your community?</h2>
              <p>Create an account to post a missing item or check reports from your neighbors.</p>
            </div>
            <Link className="lf-button lf-button-primary lf-final-button" to="/signup">
              Create an account <ArrowRight aria-hidden="true" size={17} />
            </Link>
          </section>
          <section className="lf-faq" id="faq" aria-labelledby="lf-faq-title">
            <div className="lf-faq-inner">
              <p className="lf-eyebrow"><span className="lf-eyebrow-dot" aria-hidden="true" />Helpful answers</p>
              <h2 id="lf-faq-title">A few things you may be wondering.</h2>
              <p className="lf-faq-intro">Clear answers to help you get started with LFS.</p>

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
              <Link to="/#lf-main">Home</Link>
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









