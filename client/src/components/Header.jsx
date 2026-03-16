import { Link, useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { useTheme } from '../contexts/ThemeContext'
import { useAuth } from '../contexts/AuthContext'
import { FaUser, FaSun, FaMoon, FaBars, FaTimes, FaSignOutAlt } from 'react-icons/fa'

const Header = () => {
  const { theme, toggleTheme } = useTheme()
  const { user, logout, isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768)

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768)
      if (window.innerWidth > 768) {
        setIsMenuOpen(false)
      }
    }

    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  const handleLogout = () => {
    logout()
    navigate('/')
    setIsMenuOpen(false)
  }

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen)
  }

  const closeMenu = () => {
    setIsMenuOpen(false)
  }

  return (
    <header style={styles.header}>
      <div className="container" style={styles.container}>
        <Link to="/" onClick={closeMenu}>
          <img style={styles.logo}  src="../../public/icons/logotype.svg" alt="logotype" />
        </Link>
        
        {isMobile ? (
          <>
            <button onClick={toggleMenu} style={styles.burgerButton}>
              {isMenuOpen ? <FaTimes size={24} /> : <FaBars size={24} />}
            </button>
            
            {isMenuOpen && (
              <div style={styles.mobileMenu}>
                <nav style={styles.mobileNav}>
                  <Link to="/workouts" style={styles.mobileLink} onClick={closeMenu}>
                    Тренировки
                  </Link>
                  <Link to="/exercises" style={styles.mobileLink} onClick={closeMenu}>
                    Упражнения
                  </Link>
                  
                  {isAuthenticated ? (
                    <>
                      <Link to="/profile" style={styles.mobileLink} onClick={closeMenu}>
                        Профиль
                      </Link>
                      {user?.role === 'admin' && (
                        <Link to="/admin" style={styles.mobileLink} onClick={closeMenu}>
                          Админ панель
                        </Link>
                      )}
                      <button onClick={handleLogout} style={styles.mobileLogoutButton}>
                        <FaSignOutAlt size={18} />
                        <span>Выйти</span>
                      </button>
                    </>
                  ) : (
                    <Link to="/login" style={styles.mobileLink} onClick={closeMenu}>
                      Войти
                    </Link>
                  )}
                  
                  <button onClick={toggleTheme} style={styles.mobileThemeButton}>
                    {theme === 'light' ? <FaMoon size={18} /> : <FaSun size={18} />}
                    <span>{theme === 'light' ? 'Темная тема' : 'Светлая тема'}</span>
                  </button>
                </nav>
              </div>
            )}
          </>
        ) : (
          <nav style={styles.nav}>
            <Link to="/workouts" style={styles.link}>Тренировки</Link>
            <Link to="/exercises" style={styles.link}>Упражнения</Link>
            
            {isAuthenticated ? (
              <div style={styles.userMenu}>
                {user?.role === 'admin' && (
                  <Link to="/admin" style={styles.link}>Админ панель</Link>
                )}
                <Link to="/profile" style={styles.iconButton}>
                  <FaUser size={20} />
                </Link>
                <button onClick={handleLogout} style={styles.logoutButton}>
                  <FaSignOutAlt size={18} />
                </button>
              </div>
            ) : (
              <Link to="/login" style={styles.iconButton}>
                <FaUser size={20} />
              </Link>
            )}
            
            <button onClick={toggleTheme} style={styles.themeButton}>
              {theme === 'light' ? <FaMoon size={20} /> : <FaSun size={20} />}
            </button>
          </nav>
        )}
      </div>
    </header>
  )
}

const styles = {
  header: {
    borderBottom: '1px solid var(--border-color)',
    padding: '15px 0',
    backgroundColor: 'var(--bg-primary)',
    position: 'sticky',
    top: 0,
    zIndex: 1000,
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
  },
  container: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    position: 'relative'
  },
  logo: {
    height: '5vh'
  },
  nav: {
    display: 'flex',
    gap: '20px',
    alignItems: 'center'
  },
  link: {
    color: 'var(--text-primary)',
    textDecoration: 'none',
    fontSize: '16px',
    transition: 'color 0.3s',
    ':hover': {
      color: 'var(--accent-color)'
    }
  },
  userMenu: {
    display: 'flex',
    gap: '10px',
    alignItems: 'center'
  },
  iconButton: {
    background: 'none',
    border: 'none',
    color: 'var(--text-primary)',
    cursor: 'pointer',
    padding: '8px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'background-color 0.3s',
    ':hover': {
      backgroundColor: 'var(--bg-secondary)'
    }
  },
  themeButton: {
    background: 'none',
    border: 'none',
    color: 'var(--text-primary)',
    cursor: 'pointer',
    padding: '8px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'background-color 0.3s',
    ':hover': {
      backgroundColor: 'var(--bg-secondary)'
    }
  },
  logoutButton: {
    padding: '8px 12px',
    backgroundColor: 'transparent',
    border: '1px solid var(--accent-color)',
    color: 'var(--accent-color)',
    borderRadius: '5px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '5px',
    transition: 'all 0.3s',
    ':hover': {
      backgroundColor: 'var(--accent-color)',
      color: 'white'
    }
  },
  burgerButton: {
    background: 'none',
    border: 'none',
    color: 'var(--text-primary)',
    cursor: 'pointer',
    padding: '8px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1001
  },
  mobileMenu: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'var(--bg-primary)',
    zIndex: 1000,
    padding: '80px 20px 20px',
    animation: 'slideIn 0.3s ease'
  },
  mobileNav: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px'
  },
  mobileLink: {
    color: 'var(--text-primary)',
    textDecoration: 'none',
    fontSize: '20px',
    padding: '15px',
    borderBottom: '1px solid var(--border-color)',
    transition: 'color 0.3s',
    ':hover': {
      color: 'var(--accent-color)'
    }
  },
  mobileLogoutButton: {
    background: 'none',
    border: 'none',
    color: 'var(--error-color)',
    fontSize: '20px',
    padding: '15px',
    borderBottom: '1px solid var(--border-color)',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    transition: 'color 0.3s',
    ':hover': {
      color: 'var(--accent-color)'
    }
  },
  mobileThemeButton: {
    background: 'none',
    border: 'none',
    color: 'var(--text-primary)',
    fontSize: '20px',
    padding: '15px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    transition: 'color 0.3s',
    ':hover': {
      color: 'var(--accent-color)'
    }
  }
}

export default Header