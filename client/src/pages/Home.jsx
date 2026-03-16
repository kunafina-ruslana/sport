import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import axios from 'axios'
import toast from 'react-hot-toast'

const Home = () => {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()
  const [reviews, setReviews] = useState([])
  const [currentSlide, setCurrentSlide] = useState(0)
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    comment: ''
  })
  const [errors, setErrors] = useState({})
  const touchStartX = useRef(0)
  const touchEndX = useRef(0)

  useEffect(() => {
    fetchReviews()
  }, [])

  useEffect(() => {
    const timer = setInterval(() => {
      if (reviews.length > 0) {
        setCurrentSlide((prev) => (prev + 1) % reviews.length)
      }
    }, 5000)
    return () => clearInterval(timer)
  }, [reviews])

  const fetchReviews = async () => {
    try {
      const response = await axios.get('/api/reviews')
      setReviews(response.data)
    } catch (error) {
      console.error('Error fetching reviews:', error)
    }
  }

  const handleStartWorkout = () => {
    if (!isAuthenticated) {
      const confirm = window.confirm('Прогресс не будет сохранен. Хотите авторизоваться или продолжить?')
      if (confirm) {
        navigate('/workouts')
      } else {
        navigate('/login')
      }
    } else {
      navigate('/workouts')
    }
  }

  const validateForm = () => {
    const newErrors = {}
    
    if (!formData.fullName.trim()) {
      newErrors.fullName = 'Введите ФИО'
    } else if (!/^[A-Za-zА-Яа-я\s]+$/.test(formData.fullName)) {
      newErrors.fullName = 'Только буквы'
    }
    
    if (!formData.email) {
      newErrors.email = 'Введите email'
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Неверный формат email'
    }
    
    if (!formData.comment.trim()) {
      newErrors.comment = 'Введите комментарий'
    } else if (formData.comment.length > 350) {
      newErrors.comment = 'Максимум 350 символов'
    }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmitReview = async (e) => {
    e.preventDefault()
    
    if (!validateForm()) return
    
    try {
      await axios.post('/api/reviews', formData)
      toast.success('Отправлено на модерацию')
      setFormData({ fullName: '', email: '', comment: '' })
    } catch (error) {
      toast.error('Ошибка отправки')
    }
  }

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX
  }

  const handleTouchMove = (e) => {
    touchEndX.current = e.touches[0].clientX
  }

  const handleTouchEnd = () => {
    const difference = touchStartX.current - touchEndX.current
    const minSwipeDistance = 50

    if (Math.abs(difference) > minSwipeDistance) {
      if (difference > 0) {
        // Свайп влево
        setCurrentSlide((prev) => (prev + 1) % reviews.length)
      } else {
        // Свайп вправо
        setCurrentSlide((prev) => (prev - 1 + reviews.length) % reviews.length)
      }
    }
  }

  const goToSlide = (index) => {
    setCurrentSlide(index)
  }

  const goToPrevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + reviews.length) % reviews.length)
  }

  const goToNextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % reviews.length)
  }

  return (
    <div>
      <section style={styles.hero}>
        <div className="container" style={styles.heroContent}>
          <h1 style={styles.heroTitle}>Ваш личный дневник движений к идеальной форме</h1>
          <p style={styles.heroText}>Тысячи упражнений с видеоинструкциями, умный дневник тренировок и трекинг прогресса — всё в одном приложении. Начни заниматься осознанно уже сегодня.</p>
          <button onClick={handleStartWorkout} style={styles.heroButton}>
            Начать тренировку
          </button>
        </div>
      </section>

      {/* Блок преимуществ */}
      <section className="container" style={styles.benefits}>
        <h2 style={styles.sectionTitle}>Почему выбирают нас</h2>
        <div style={styles.benefitsGrid}>
          <div style={styles.benefitCard}>
            <div style={styles.benefitIcon}>🏋️</div>
            <h3 style={styles.benefitTitle}>1000+ упражнений</h3>
            <p style={styles.benefitText}>Обширная база упражнений с видеоинструкциями и подробным описанием техники выполнения</p>
          </div>
          <div style={styles.benefitCard}>
            <div style={styles.benefitIcon}>📊</div>
            <h3 style={styles.benefitTitle}>Трекинг прогресса</h3>
            <p style={styles.benefitText}>Детальная статистика ваших тренировок, графики прогресса и достижения целей</p>
          </div>
          <div style={styles.benefitCard}>
            <div style={styles.benefitIcon}>🎯</div>
            <h3 style={styles.benefitTitle}>Персональные программы</h3>
            <p style={styles.benefitText}>Индивидуальные планы тренировок, адаптированные под ваши цели и уровень подготовки</p>
          </div>
          <div style={styles.benefitCard}>
            <div style={styles.benefitIcon}>📱</div>
            <h3 style={styles.benefitTitle}>Удобный дневник</h3>
            <p style={styles.benefitText}>Интуитивно понятный интерфейс для записи тренировок, весов и повторений</p>
          </div>
        </div>
      </section>

      {/* Слайдер отзывов */}
      {reviews.length > 0 && (
        <section className="container" style={styles.reviews}>
          <h2 style={styles.sectionTitle}>Отзывы наших пользователей</h2>
          <div 
            style={styles.sliderContainer}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          >
            <button onClick={goToPrevSlide} style={styles.sliderButton}>
              ❮
            </button>
            
            <div style={styles.sliderTrack}>
              <div style={styles.reviewCard}>
                <p style={styles.reviewComment}>"{reviews[currentSlide].comment}"</p>
                <p style={styles.reviewAuthor}>- {reviews[currentSlide].fullName}</p>
              </div>
            </div>

            <button onClick={goToNextSlide} style={styles.sliderButton}>
              ❯
            </button>
          </div>

          {/* Индикаторы слайдов */}
          <div style={styles.sliderDots}>
            {reviews.map((_, index) => (
              <span
                key={index}
                onClick={() => goToSlide(index)}
                style={{
                  ...styles.dot,
                  backgroundColor: index === currentSlide ? 'var(--accent-color)' : 'var(--text-secondary)',
                }}
              />
            ))}
          </div>
        </section>
      )}

      <section className="container" style={styles.reviewForm}>
        <h2 style={styles.sectionTitle}>Оставить отзыв</h2>
        <form onSubmit={handleSubmitReview} style={styles.form}>
          <div style={styles.formGroup}>
            <input
              type="text"
              placeholder="ФИО"
              value={formData.fullName}
              onChange={(e) => setFormData({...formData, fullName: e.target.value})}
              style={styles.input}
            />
            {errors.fullName && <span className="error">{errors.fullName}</span>}
          </div>
          
          <div style={styles.formGroup}>
            <input
              type="email"
              placeholder="Email"
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              style={styles.input}
            />
            {errors.email && <span className="error">{errors.email}</span>}
          </div>
          
          <div style={styles.formGroup}>
            <textarea
              placeholder="Комментарий (максимум 350 символов)"
              rows="5"
              value={formData.comment}
              onChange={(e) => setFormData({...formData, comment: e.target.value})}
              style={styles.textarea}
              maxLength={350}
            />
            <div style={styles.charCounter}>
              {formData.comment.length}/350 символов
            </div>
            {errors.comment && <span className="error">{errors.comment}</span>}
          </div>
          
          <button type="submit" className="btn" style={styles.submitButton}>
            Отправить
          </button>
        </form>
      </section>
    </div>
  )
}

const styles = {
  hero: {
    backgroundImage: 'linear-gradient(rgba(0,0,0,0.5), rgba(0,0,0,0.5)), url("../../public/images/bg.jpg")',
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    backgroundAttachment: 'fixed',
    minHeight: '90vh',
    display: 'flex',
    alignItems: 'center',
    '@media (max-width: 768px)': {
      minHeight: '80vh'
    }
  },
  heroContent: {
    color: 'white',
    textAlign: 'center',
    padding: '20px'
  },
  heroTitle: {
    fontSize: '48px',
    marginBottom: '20px',
    '@media (max-width: 768px)': {
      fontSize: '32px'
    }
  },
  heroText: {
    fontSize: '20px',
    marginBottom: '30px',
    maxWidth: '600px',
    margin: '0 auto 30px',
    '@media (max-width: 768px)': {
      fontSize: '16px'
    }
  },
  heroButton: {
    padding: '15px 40px',
    fontSize: '18px',
    backgroundColor: 'var(--accent-color)',
    color: 'white',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    '@media (max-width: 768px)': {
      padding: '12px 30px',
      fontSize: '16px'
    }
  },
  sectionTitle: {
    fontSize: '32px',
    marginBottom: '30px',
    textAlign: 'center',
    '@media (max-width: 768px)': {
      fontSize: '24px'
    }
  },
  // Стили для преимуществ
  benefits: {
    padding: '50px 0',
    backgroundColor: 'var(--bg-primary)'
  },
  benefitsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '30px',
    padding: '0 20px',
    '@media (max-width: 768px)': {
      gridTemplateColumns: '1fr',
      gap: '20px'
    }
  },
  benefitCard: {
    padding: '30px',
    backgroundColor: 'var(--bg-secondary)',
    borderRadius: '10px',
    textAlign: 'center',
    transition: 'transform 0.3s ease',
    cursor: 'default',
    ':hover': {
      transform: 'translateY(-5px)'
    }
  },
  benefitIcon: {
    fontSize: '48px',
    marginBottom: '15px'
  },
  benefitTitle: {
    fontSize: '20px',
    marginBottom: '10px',
    color: 'var(--text-primary)'
  },
  benefitText: {
    fontSize: '14px',
    color: 'var(--text-secondary)',
    lineHeight: '1.6'
  },
  // Стили для слайдера
  reviews: {
    padding: '50px 0',
    backgroundColor: 'var(--bg-secondary)'
  },
  sliderContainer: {
    position: 'relative',
    maxWidth: '800px',
    margin: '0 auto',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '20px',
    padding: '0 40px',
    '@media (max-width: 768px)': {
      gap: '10px',
      padding: '0 30px'
    }
  },
  sliderTrack: {
    flex: 1,
    minHeight: '200px',
    display: 'flex',
    alignItems: 'center'
  },
  reviewCard: {
    padding: '30px',
    backgroundColor: 'var(--bg-primary)',
    borderRadius: '10px',
    boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
    width: '100%'
  },
  reviewComment: {
    fontSize: '16px',
    fontStyle: 'italic',
    marginBottom: '15px',
    lineHeight: '1.6',
    color: 'var(--text-primary)'
  },
  reviewAuthor: {
    fontSize: '14px',
    fontWeight: 'bold',
    color: 'var(--accent-color)',
    textAlign: 'right'
  },
  sliderButton: {
    backgroundColor: 'transparent',
    border: '2px solid var(--accent-color)',
    color: 'var(--accent-color)',
    fontSize: '24px',
    width: '40px',
    height: '40px',
    borderRadius: '50%',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all 0.3s ease',
    ':hover': {
      backgroundColor: 'var(--accent-color)',
      color: 'white'
    },
    '@media (max-width: 768px)': {
      fontSize: '18px',
      width: '30px',
      height: '30px'
    }
  },
  sliderDots: {
    display: 'flex',
    justifyContent: 'center',
    gap: '10px',
    marginTop: '20px'
  },
  dot: {
    width: '10px',
    height: '10px',
    borderRadius: '50%',
    cursor: 'pointer',
    transition: 'background-color 0.3s ease'
  },
  // Стили для формы отзыва
  reviewForm: {
    padding: '50px 0'
  },
  form: {
    maxWidth: '500px',
    margin: '0 auto',
    padding: '0 20px'
  },
  formGroup: {
    marginBottom: '20px'
  },
  input: {
    width: '100%',
    padding: '12px 15px',
    border: '1px solid var(--border-color)',
    borderRadius: '5px',
    fontSize: '16px',
    backgroundColor: 'var(--bg-primary)',
    color: 'var(--text-primary)',
    transition: 'border-color 0.3s ease',
    ':focus': {
      outline: 'none',
      borderColor: 'var(--accent-color)'
    }
  },
  textarea: {
    width: '100%',
    padding: '12px 15px',
    border: '1px solid var(--border-color)',
    borderRadius: '5px',
    fontSize: '16px',
    backgroundColor: 'var(--bg-primary)',
    color: 'var(--text-primary)',
    resize: 'none',
    fontFamily: 'inherit',
    transition: 'border-color 0.3s ease',
    ':focus': {
      outline: 'none',
      borderColor: 'var(--accent-color)'
    }
  },
  charCounter: {
    fontSize: '12px',
    color: 'var(--text-secondary)',
    marginTop: '5px',
    textAlign: 'right'
  },
  submitButton: {
    width: '100%',
    padding: '12px',
    fontSize: '16px',
    backgroundColor: 'var(--accent-color)',
    color: 'white',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    ':hover': {
      opacity: 0.9,
      transform: 'translateY(-2px)'
    }
  }
}

export default Home