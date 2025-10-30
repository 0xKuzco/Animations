import './App.css'
import AsciiGlobe from './components/AsciiGlobe'
import GDSVisualization from './components/GDSVisualization'
import Timeline from './components/Timeline'

function App() {
  return (
    <div className="app">
      <header className="app-header">
        <h1>The Evolution of Lending: From Banks to Decoupled Infrastructure</h1>
        <p className="app-subtitle">How borrower experiences have transformed from monolithic banks to decoupled infrastructure</p>
      </header>

      <section className="globe-section">
        <AsciiGlobe />
      </section>

      <section className="content-section">
        <div className="content-wrapper">
          <h2>The Unbundling of Financial Services</h2>
          <p>
            For decades, traditional banks controlled every aspect of the lending experience—from the user interface
            to the balance sheet. Borrowers had limited choices and slow settlement times.
          </p>
          <p>
            The rise of fintech began to separate these concerns, with modern UX layers built on top of traditional
            banking infrastructure. But these solutions were still tightly coupled through white-label partnerships.
          </p>
        </div>
      </section>

      <Timeline />

      <section className="content-section">
        <div className="content-wrapper">
          <h2>The GDS Architecture</h2>
          <p>
            A neutral middleware platform connects neobanks to lender networks through encrypted routing.
            Applications flow as encrypted packets, offers return in real-time, and settlement happens instantly
            via stablecoin rails.
          </p>
        </div>
      </section>

      <GDSVisualization />

      <section className="content-section">
        <div className="content-wrapper">
          <h2>The Future of Lending Infrastructure</h2>
          <p>
            This decoupled architecture enables instant settlement, competitive real-time offers, and complete separation
            between user experience and capital provision—creating a more efficient, competitive lending market.
          </p>
        </div>
      </section>

      <footer className="app-footer">
        <p>Built with React, Three.js, and GSAP</p>
      </footer>
    </div>
  )
}

export default App
