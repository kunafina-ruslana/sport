import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

const Register = () => {
  const navigate = useNavigate()
  const { register } = useAuth()
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    birthDate: '',
    gender: 'unspecified',
    agreement: false
  })
  const [errors, setErrors] = useState({})

  const validateForm = () => {
    const newErrors = {}
    
    if (!formData.firstName) {
      newErrors.firstName = 'Введите имя'
    } else if (!/^[A-Za-zА-Яа-я]+$/.test(formData.firstName)) {
      newErrors.firstName = 'Только буквы'
    }
    
    if (!formData.lastName) {
      newErrors.lastName = 'Введите фамилию'
    } else if (!/^[A-Za-zА-Яа-я]+$/.test(formData.lastName)) {
      newErrors.lastName = 'Только буквы'
    }
    
    if (!formData.email) {
      newErrors.email = 'Введите email'
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Неверный формат email'
    }
    
    if (!formData.password) {
      newErrors.password = 'Введите пароль'
    } else if (formData.password.length < 8) {
      newErrors.password = 'Минимум 8 символов'
    } else if (!/[A-Za-z]/.test(formData.password) || !/[0-9]/.test(formData.password)) {
      newErrors.password = 'Должен содержать буквы и цифры'
    }
    
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Пароли не совпадают'
    }
    
    if (!formData.birthDate) {
      newErrors.birthDate = 'Введите дату рождения'
    } else {
      const birthYear = new Date(formData.birthDate).getFullYear()
      const currentYear = new Date().getFullYear()
      const age = currentYear - birthYear
      
      if (age < 8 || age > 100) {
        newErrors.birthDate = 'Возраст должен быть от 8 до 100 лет'
      }
    }
    
    if (!formData.agreement) {
      newErrors.agreement = 'Необходимо согласие'
    }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!validateForm()) return
    
    const success = await register(formData)
    if (success) {
      navigate('/profile')
    }
  }

  return (
    <div className="container" style={styles.container}>
      <div style={styles.formContainer}>
        <h1 style={styles.title}>Регистрация</h1>
        
        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.formGroup}>
            <input
              type="text"
              placeholder="Имя"
              value={formData.firstName}
              onChange={(e) => setFormData({...formData, firstName: e.target.value})}
            />
            {errors.firstName && <span className="error">{errors.firstName}</span>}
          </div>
          
          <div style={styles.formGroup}>
            <input
              type="text"
              placeholder="Фамилия"
              value={formData.lastName}
              onChange={(e) => setFormData({...formData, lastName: e.target.value})}
            />
            {errors.lastName && <span className="error">{errors.lastName}</span>}
          </div>
          
          <div style={styles.formGroup}>
            <input
              type="email"
              placeholder="Email"
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
            />
            {errors.email && <span className="error">{errors.email}</span>}
          </div>
          
          <div style={styles.formGroup}>
            <input
              type="password"
              placeholder="Пароль"
              value={formData.password}
              onChange={(e) => setFormData({...formData, password: e.target.value})}
            />
            {errors.password && <span className="error">{errors.password}</span>}
          </div>
          
          <div style={styles.formGroup}>
            <input
              type="password"
              placeholder="Подтверждение пароля"
              value={formData.confirmPassword}
              onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
            />
            {errors.confirmPassword && <span className="error">{errors.confirmPassword}</span>}
          </div>
          
          <div style={styles.formGroup}>
            <input
              type="date"
              value={formData.birthDate}
              onChange={(e) => setFormData({...formData, birthDate: e.target.value})}
            />
            {errors.birthDate && <span className="error">{errors.birthDate}</span>}
          </div>
          
          <div style={styles.formGroup}>
            <select
              value={formData.gender}
              onChange={(e) => setFormData({...formData, gender: e.target.value})}
            >
              <option value="unspecified">Не указан</option>
              <option value="male">Мужчина</option>
              <option value="female">Женщина</option>
            </select>
          </div>
          
          <div style={styles.formGroup}>
            <label style={styles.checkbox}>
              <input
                type="checkbox"
                checked={formData.agreement}
                onChange={(e) => setFormData({...formData, agreement: e.target.checked})}
              />
              Согласие на обработку персональных данных
            </label>
            {errors.agreement && <span className="error">{errors.agreement}</span>}
          </div>
          
          <button type="submit" className="btn" style={styles.button}>
            Зарегистрироваться
          </button>
        </form>
        
        <p style={styles.link}>
          Уже есть аккаунт? <Link to="/login">Войти</Link>
        </p>
      </div>
    </div>
  )
}

const styles = {
  container: {
    minHeight: 'calc(100vh - 200px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '20px'
  },
  formContainer: {
    maxWidth: '500px',
    width: '100%',
    padding: '30px',
    backgroundColor: 'var(--bg-secondary)',
    borderRadius: '10px'
  },
  title: {
    fontSize: '28px',
    marginBottom: '30px',
    textAlign: 'center'
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '15px'
  },
  formGroup: {
    marginBottom: '5px'
  },
  button: {
    width: '100%',
    marginTop: '10px'
  },
  checkbox: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    cursor: 'pointer'
  },
  link: {
    marginTop: '20px',
    textAlign: 'center',
    '& a': {
      color: 'var(--accent-color)',
      textDecoration: 'none'
    }
  }
}

export default Register