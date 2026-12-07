import ChatWidget from "../components/chat-widget";
import packages from "../data/packages.json";

export default function Home() {
  const featuredPackage = packages.find((item) => item.id === "pattaya-eco");

  if (!featuredPackage) {
    throw new Error("The Pattaya ECO package is missing from data/packages.json.");
  }

  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>

      <header className="site-header">
        <a className="brand" href="#top" aria-label="Greedy Adventures home">
          Greedy Adventures
        </a>
        <nav className="site-nav" aria-label="Main navigation">
          <a href="#jump-details">Pattaya jump</a>
          <a className="button button-small" href={featuredPackage.sourceUrl}>
            View jump details
          </a>
        </nav>
      </header>

      <main id="main-content">
        <section className="hero" id="top" aria-labelledby="hero-title">
          <div className="hero-copy">
            <p className="eyebrow">Greedy Adventures</p>
            <h1 id="hero-title">Where to next?</h1>
            <p className="hero-description">
              Thinking about your first tandem jump? Start with the Pattaya
              sea-view skydive and see what the package includes.
            </p>
            <a className="button" href="#jump-details">
              Explore the Pattaya jump
            </a>
          </div>
          <div className="hero-note">
            <p className="eyebrow">First jump</p>
            <h2>Nervous? Good. Ask away.</h2>
            <p>
              Get to know the jump, compare what is included, and take your
              time deciding.
            </p>
          </div>
        </section>

        <section
          className="experience-section"
          id="jump-details"
          aria-labelledby="experience-title"
        >
          <div className="section-heading">
            <p className="eyebrow">Thailand · Pattaya</p>
            <h2 id="experience-title">Pick your first jump</h2>
            <p>
              A tandem skydive over the Gulf of Thailand, with an instructor.
            </p>
          </div>

          <article className="package-card">
            <div className="package-heading">
              <div>
                <p className="eyebrow">Sea View Tandem Skydive</p>
                <h3>{featuredPackage.name}</h3>
              </div>
              <p className="package-price">{featuredPackage.price}</p>
            </div>
            <p className="package-description">
              {featuredPackage.description}
            </p>
            <h4>What&apos;s included</h4>
            <ul className="inclusion-list">
              {featuredPackage.inclusions.map((inclusion) => (
                <li key={inclusion}>{inclusion}</li>
              ))}
            </ul>
            <a
              className="button"
              href={featuredPackage.sourceUrl}
              target="_blank"
              rel="noreferrer"
            >
              View jump details
            </a>
          </article>
        </section>
      </main>

      <footer className="site-footer">
        <a href="https://greedyadventures.com/">Greedy Adventures</a>
        <p>Take your time. Ask questions. Choose when you&apos;re ready.</p>
      </footer>
      <ChatWidget />
    </>
  );
}
