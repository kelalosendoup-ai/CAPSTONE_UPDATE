import { Link } from 'react-router-dom';

const Header = () => {

  const handleSustainabilityClick = (e) => {
    e.preventDefault();
    const section = document.getElementById('sustainability');
    if (section) {
      // Offset for fixed header height (60px)
      const headerOffset = 70;
      const top = section.getBoundingClientRect().top + window.pageYOffset - headerOffset;
      window.scrollTo({ top, behavior: 'smooth' });
    } else {
      // Not on home page — navigate there first
      window.location.href = '/#sustainability';
    }
  };

  const handleHomeClick = (e) => {
    e.preventDefault();
    if (window.location.pathname === '/') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      window.location.href = '/';
    }
  };

  return (
    <header>
        <div className="container">
            <nav>
                <div className="logo">
                    <i className="fa-solid fa-cube"></i> FitVision
                </div>
                
                <div className="nav-links">
                    <a href="/" onClick={handleHomeClick}>Home</a>
                    <a href="#sustainability" onClick={handleSustainabilityClick}>Sustainability</a>
                    <Link to="/about">About</Link>
                    <Link to="/contact">Contact</Link>
                    
                    <Link to="/signup" className="btn-login">
                        Sign Up
                    </Link>
                </div>
                
            </nav>
        </div>
    </header>
  );
};

export default Header;