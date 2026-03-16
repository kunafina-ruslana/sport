import { Link } from 'react-router-dom'

const Footer = () => {
  return (
    <footer style={styles.footer}>
      <div className="container" style={styles.container}>
        <div style={styles.logoSection}>
          <Link to="/" style={styles.logo}>
            Дневник движений
          </Link>
          <p style={styles.copyright}>© 2024 Все права защищены</p>
        </div>
        
        <nav style={styles.nav}>
          <Link to="/workouts" style={styles.link}>Тренировки</Link>
          <Link to="/exercises" style={styles.link}>Упражнения</Link>
          <Link to="/about" style={styles.link}>О нас</Link>
          <Link to="/contact" style={styles.link}>Контакты</Link>
        </nav>
      </div>
    </footer>
  )
}

const styles = {
  footer: {
    borderTop: '1px solid var(--border-color)',
    padding: '30px 0',
    backgroundColor: 'var(--bg-secondary)',
    marginTop: '50px'
  },
  container: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '20px',
    '@media (max-width: 768px)': {
      flexDirection: 'column',
      textAlign: 'center'
    }
  },
  logoSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
    '@media (max-width: 768px)': {
      alignItems: 'center'
    }
  },
  logo: {
    fontSize: '20px',
    fontWeight: 'bold',
    color: 'var(--accent-color)',
    textDecoration: 'none'
  },
  copyright: {
    color: 'var(--text-primary)',
    opacity: 0.7,
    fontSize: '14px'
  },
  nav: {
    display: 'flex',
    gap: '20px',
    flexWrap: 'wrap',
    '@media (max-width: 768px)': {
      justifyContent: 'center'
    }
  },
  link: {
    color: 'var(--text-primary)',
    textDecoration: 'none',
    fontSize: '14px',
    transition: 'color 0.3s',
    ':hover': {
      color: 'var(--accent-color)'
    }
  }
}

export default Footer