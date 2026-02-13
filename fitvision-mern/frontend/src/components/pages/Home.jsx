import Header from '../Header';
import Hero from '../Hero';
import Steps from '../Steps';
import Sustainability from '../Sustainability';
import Footer from '../Footer';
import '../styles/home.css';
import '../styles/nav.css';
import '../styles/footer.css';

const Home = () => {
  return (
    <>
      <Header />
      <main>
        <section id="home">
          <Hero />
        </section>
        <Steps />
        <section id="sustainability">
          <Sustainability />
        </section>
      </main>
      <Footer />
    </>
  );
};

export default Home;