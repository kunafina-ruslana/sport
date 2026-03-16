import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import axios from 'axios'
import toast from 'react-hot-toast'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend
} from 'recharts'

const Profile = () => {
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState('profile')
  const [profileData, setProfileData] = useState(null)
  const [progress, setProgress] = useState(null)
  const [measurements, setMeasurements] = useState([])
  const [favorites, setFavorites] = useState([])
  const [editing, setEditing] = useState(false)
  const [formData, setFormData] = useState({})
  const [validationErrors, setValidationErrors] = useState({})
  const [loading, setLoading] = useState({
    profile: false,
    progress: false,
    measurements: false,
    favorites: false
  })

  useEffect(() => {
    fetchProfileData()
    fetchProgress()
    fetchMeasurements()
    fetchFavorites()
  }, [])

  const fetchProfileData = async () => {
    try {
      setLoading(prev => ({ ...prev, profile: true }))
      const response = await axios.get('/api/users/profile')
      setProfileData(response.data)
      setFormData(response.data)
    } catch (error) {
      console.error('Error fetching profile:', error)
      toast.error('Ошибка загрузки профиля')
    } finally {
      setLoading(prev => ({ ...prev, profile: false }))
    }
  }

  const fetchProgress = async () => {
    try {
      setLoading(prev => ({ ...prev, progress: true }))
      const response = await axios.get('/api/users/progress')
      setProgress(response.data)
    } catch (error) {
      console.error('Error fetching progress:', error)
      toast.error('Ошибка загрузки прогресса')
    } finally {
      setLoading(prev => ({ ...prev, progress: false }))
    }
  }

  const fetchMeasurements = async () => {
    try {
      setLoading(prev => ({ ...prev, measurements: true }))
      const response = await axios.get('/api/users/measurements')
      setMeasurements(response.data || [])
    } catch (error) {
      console.error('Error fetching measurements:', error)
      toast.error('Ошибка загрузки замеров')
    } finally {
      setLoading(prev => ({ ...prev, measurements: false }))
    }
  }

  const fetchFavorites = async () => {
    try {
      setLoading(prev => ({ ...prev, favorites: true }))
      const response = await axios.get('/api/users/favorites')
      setFavorites(response.data || [])
    } catch (error) {
      console.error('Error fetching favorites:', error)
      toast.error('Ошибка загрузки избранного')
    } finally {
      setLoading(prev => ({ ...prev, favorites: false }))
    }
  }

  const validateForm = () => {
    const errors = {}
    
    // Валидация имени
    if (!formData.firstName?.trim()) {
      errors.firstName = 'Имя обязательно для заполнения'
    } else if (formData.firstName.length < 2) {
      errors.firstName = 'Имя должно содержать минимум 2 символа'
    } else if (formData.firstName.length > 50) {
      errors.firstName = 'Имя не должно превышать 50 символов'
    } else if (!/^[A-Za-zА-Яа-я\s-]+$/.test(formData.firstName)) {
      errors.firstName = 'Имя может содержать только буквы, пробелы и дефисы'
    }
    
    // Валидация фамилии
    if (!formData.lastName?.trim()) {
      errors.lastName = 'Фамилия обязательна для заполнения'
    } else if (formData.lastName.length < 2) {
      errors.lastName = 'Фамилия должна содержать минимум 2 символа'
    } else if (formData.lastName.length > 50) {
      errors.lastName = 'Фамилия не должна превышать 50 символов'
    } else if (!/^[A-Za-zА-Яа-я\s-]+$/.test(formData.lastName)) {
      errors.lastName = 'Фамилия может содержать только буквы, пробелы и дефисы'
    }
    
    // Валидация веса
    if (formData.weight && formData.weight !== '') {
      const weight = Number(formData.weight)
      if (isNaN(weight)) {
        errors.weight = 'Вес должен быть числом'
      } else if (weight < 20 || weight > 300) {
        errors.weight = 'Вес должен быть от 20 до 300 кг'
      }
    }
    
    // Валидация роста
    if (formData.height && formData.height !== '') {
      const height = Number(formData.height)
      if (isNaN(height)) {
        errors.height = 'Рост должен быть числом'
      } else if (height < 100 || height > 250) {
        errors.height = 'Рост должен быть от 100 до 250 см'
      }
    }
    
    // Валидация груди
    if (formData.chest && formData.chest !== '') {
      const chest = Number(formData.chest)
      if (isNaN(chest)) {
        errors.chest = 'Обхват груди должен быть числом'
      } else if (chest < 50 || chest > 200) {
        errors.chest = 'Обхват груди должен быть от 50 до 200 см'
      }
    }
    
    // Валидация талии
    if (formData.waist && formData.waist !== '') {
      const waist = Number(formData.waist)
      if (isNaN(waist)) {
        errors.waist = 'Обхват талии должен быть числом'
      } else if (waist < 40 || waist > 200) {
        errors.waist = 'Обхват талии должен быть от 40 до 200 см'
      }
    }
    
    // Валидация бедер
    if (formData.hips && formData.hips !== '') {
      const hips = Number(formData.hips)
      if (isNaN(hips)) {
        errors.hips = 'Обхват бедер должен быть числом'
      } else if (hips < 50 || hips > 200) {
        errors.hips = 'Обхват бедер должен быть от 50 до 200 см'
      }
    }
    
    // Валидация цели
    if (formData.goal && formData.goal.length > 500) {
      errors.goal = 'Цель не должна превышать 500 символов'
    }
    
    setValidationErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleUpdateProfile = async (e) => {
    e.preventDefault()
    setValidationErrors({})
    
    if (!validateForm()) {
      toast.error('Пожалуйста, исправьте ошибки в форме')
      return
    }
    
    try {
      const response = await axios.put('/api/users/profile', formData)
      setEditing(false)
      toast.success(response.data.message || 'Профиль обновлен')
      fetchProfileData()
    } catch (error) {
      console.error('Error updating profile:', error)
      if (error.response?.data?.errors) {
        setValidationErrors(error.response.data.errors)
        toast.error('Пожалуйста, исправьте ошибки в форме')
      } else {
        toast.error(error.response?.data?.message || 'Ошибка обновления профиля')
      }
    }
  }

  const handleAddMeasurement = async () => {
    try {
      await axios.post('/api/users/measurements', {
        weight: profileData?.weight,
        height: profileData?.height,
        chest: profileData?.chest,
        waist: profileData?.waist,
        hips: profileData?.hips
      })
      toast.success('Замеры сохранены')
      fetchMeasurements()
    } catch (error) {
      console.error('Error adding measurement:', error)
      toast.error('Ошибка сохранения замеров')
    }
  }

  const chartData = measurements.map(m => ({
    date: new Date(m.date).toLocaleDateString(),
    weight: m.weight,
    chest: m.chest,
    waist: m.waist,
    hips: m.hips
  }))

  const workoutChartData = progress?.workouts?.map(w => ({
    date: new Date(w.date).toLocaleDateString(),
    duration: w.duration,
    calories: w.caloriesBurned
  })) || []

  const handleInputChange = (field, value) => {
    setFormData({...formData, [field]: value})
    // Очищаем ошибку для этого поля при изменении
    if (validationErrors[field]) {
      setValidationErrors(prev => {
        const newErrors = {...prev}
        delete newErrors[field]
        return newErrors
      })
    }
  }

  return (
    <div className="container" style={styles.container}>
      <h1 style={styles.title}>Личный кабинет</h1>
      
      <div style={styles.tabs}>
        <button
          style={{...styles.tab, ...(activeTab === 'profile' && styles.activeTab)}}
          onClick={() => setActiveTab('profile')}
        >
          Профиль
        </button>
        <button
          style={{...styles.tab, ...(activeTab === 'progress' && styles.activeTab)}}
          onClick={() => setActiveTab('progress')}
        >
          Прогресс
        </button>
        <button
          style={{...styles.tab, ...(activeTab === 'measurements' && styles.activeTab)}}
          onClick={() => setActiveTab('measurements')}
        >
          Замеры
        </button>
        <button
          style={{...styles.tab, ...(activeTab === 'favorites' && styles.activeTab)}}
          onClick={() => setActiveTab('favorites')}
        >
          Избранное
        </button>
      </div>
      
      {activeTab === 'profile' && (
        <div style={styles.tabContent}>
          {loading.profile ? (
            <div style={styles.loading}>Загрузка...</div>
          ) : editing ? (
            <form onSubmit={handleUpdateProfile} style={styles.form}>
              <div style={styles.formGroup}>
                <label>Имя *</label>
                <input
                  type="text"
                  value={formData.firstName || ''}
                  onChange={(e) => handleInputChange('firstName', e.target.value)}
                  className={validationErrors.firstName ? 'error-input' : ''}
                />
                {validationErrors.firstName && (
                  <span className="error">{validationErrors.firstName}</span>
                )}
              </div>
              
              <div style={styles.formGroup}>
                <label>Фамилия *</label>
                <input
                  type="text"
                  value={formData.lastName || ''}
                  onChange={(e) => handleInputChange('lastName', e.target.value)}
                  className={validationErrors.lastName ? 'error-input' : ''}
                />
                {validationErrors.lastName && (
                  <span className="error">{validationErrors.lastName}</span>
                )}
              </div>
              
              <div style={styles.formGroup}>
                <label>Вес (кг)</label>
                <input
                  type="number"
                  step="0.1"
                  min="20"
                  max="300"
                  value={formData.weight || ''}
                  onChange={(e) => handleInputChange('weight', e.target.value)}
                  className={validationErrors.weight ? 'error-input' : ''}
                />
                {validationErrors.weight && (
                  <span className="error">{validationErrors.weight}</span>
                )}
                <small style={styles.hint}>От 20 до 300 кг</small>
              </div>
              
              <div style={styles.formGroup}>
                <label>Рост (см)</label>
                <input
                  type="number"
                  step="0.1"
                  min="100"
                  max="250"
                  value={formData.height || ''}
                  onChange={(e) => handleInputChange('height', e.target.value)}
                  className={validationErrors.height ? 'error-input' : ''}
                />
                {validationErrors.height && (
                  <span className="error">{validationErrors.height}</span>
                )}
                <small style={styles.hint}>От 100 до 250 см</small>
              </div>
              
              <div style={styles.formGroup}>
                <label>Грудь (см)</label>
                <input
                  type="number"
                  step="0.1"
                  min="50"
                  max="200"
                  value={formData.chest || ''}
                  onChange={(e) => handleInputChange('chest', e.target.value)}
                  className={validationErrors.chest ? 'error-input' : ''}
                />
                {validationErrors.chest && (
                  <span className="error">{validationErrors.chest}</span>
                )}
                <small style={styles.hint}>От 50 до 200 см</small>
              </div>
              
              <div style={styles.formGroup}>
                <label>Талия (см)</label>
                <input
                  type="number"
                  step="0.1"
                  min="40"
                  max="200"
                  value={formData.waist || ''}
                  onChange={(e) => handleInputChange('waist', e.target.value)}
                  className={validationErrors.waist ? 'error-input' : ''}
                />
                {validationErrors.waist && (
                  <span className="error">{validationErrors.waist}</span>
                )}
                <small style={styles.hint}>От 40 до 200 см</small>
              </div>
              
              <div style={styles.formGroup}>
                <label>Бедра (см)</label>
                <input
                  type="number"
                  step="0.1"
                  min="50"
                  max="200"
                  value={formData.hips || ''}
                  onChange={(e) => handleInputChange('hips', e.target.value)}
                  className={validationErrors.hips ? 'error-input' : ''}
                />
                {validationErrors.hips && (
                  <span className="error">{validationErrors.hips}</span>
                )}
                <small style={styles.hint}>От 50 до 200 см</small>
              </div>
              
              <div style={styles.formGroup}>
                <label>Цель</label>
                <textarea
                  value={formData.goal || ''}
                  onChange={(e) => handleInputChange('goal', e.target.value)}
                  rows="3"
                  className={validationErrors.goal ? 'error-input' : ''}
                />
                {validationErrors.goal && (
                  <span className="error">{validationErrors.goal}</span>
                )}
                <small style={styles.hint}>Максимум 500 символов</small>
              </div>
              
              <div style={styles.formActions}>
                <button type="submit" className="btn">Сохранить</button>
                <button type="button" className="btn btn-secondary" onClick={() => {
                  setEditing(false)
                  setValidationErrors({})
                  setFormData(profileData)
                }}>
                  Отмена
                </button>
              </div>
            </form>
          ) : (
            <div style={styles.profileInfo}>
              <p><strong>Имя:</strong> {profileData?.firstName} {profileData?.lastName}</p>
              <p><strong>Email:</strong> {profileData?.email}</p>
              <p><strong>Дата рождения:</strong> {profileData?.birthDate ? new Date(profileData.birthDate).toLocaleDateString() : 'Не указана'}</p>
              <p><strong>Пол:</strong> {
                profileData?.gender === 'male' ? 'Мужчина' : 
                profileData?.gender === 'female' ? 'Женщина' : 'Не указан'
              }</p>
              <p><strong>Уровень:</strong> {
                profileData?.fitnessLevel === 'beginner' ? 'Новичок' : 
                profileData?.fitnessLevel === 'intermediate' ? 'Средний' : 'Продвинутый'
              }</p>
              <p><strong>Вес:</strong> {profileData?.weight ? `${profileData.weight} кг` : 'Не указан'}</p>
              <p><strong>Рост:</strong> {profileData?.height ? `${profileData.height} см` : 'Не указан'}</p>
              <p><strong>Грудь:</strong> {profileData?.chest ? `${profileData.chest} см` : 'Не указана'}</p>
              <p><strong>Талия:</strong> {profileData?.waist ? `${profileData.waist} см` : 'Не указана'}</p>
              <p><strong>Бедра:</strong> {profileData?.hips ? `${profileData.hips} см` : 'Не указаны'}</p>
              <p><strong>Цель:</strong> {profileData?.goal || 'Не указана'}</p>
              
              <button onClick={() => setEditing(true)} className="btn" style={styles.editButton}>
                Редактировать
              </button>
            </div>
          )}
        </div>
      )}
      
      {/* Остальные табы остаются без изменений */}
      {activeTab === 'progress' && (
        <div style={styles.tabContent}>
          {loading.progress ? (
            <div style={styles.loading}>Загрузка...</div>
          ) : (
            <>
              <div style={styles.stats}>
                <div style={styles.statCard}>
                  <h3>Всего тренировок</h3>
                  <p style={styles.statValue}>{progress?.totalWorkouts || 0}</p>
                </div>
                <div style={styles.statCard}>
                  <h3>Сожжено калорий</h3>
                  <p style={styles.statValue}>{progress?.totalCalories || 0}</p>
                </div>
                <div style={styles.statCard}>
                  <h3>Времени (мин)</h3>
                  <p style={styles.statValue}>{progress?.totalMinutes || 0}</p>
                </div>
                <div style={styles.statCard}>
                  <h3>ИМТ</h3>
                  <p style={styles.statValue}>{progress?.bmi || '—'}</p>
                </div>
              </div>
              
              {workoutChartData.length > 0 && (
                <div style={styles.chart}>
                  <h3>График тренировок</h3>
                  <LineChart width={600} height={300} data={workoutChartData}>
                    <XAxis dataKey="date" />
                    <YAxis />
                    <CartesianGrid strokeDasharray="3 3" />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="duration" stroke="var(--accent-color)" />
                  </LineChart>
                </div>
              )}
            </>
          )}
        </div>
      )}
      
      {activeTab === 'measurements' && (
        <div style={styles.tabContent}>
          {loading.measurements ? (
            <div style={styles.loading}>Загрузка...</div>
          ) : (
            <>
              <button onClick={handleAddMeasurement} className="btn" style={styles.addButton}>
                Сохранить текущие замеры
              </button>
              
              {chartData.length > 0 && (
                <div style={styles.chart}>
                  <h3>Динамика замеров</h3>
                  <LineChart width={600} height={300} data={chartData}>
                    <XAxis dataKey="date" />
                    <YAxis />
                    <CartesianGrid strokeDasharray="3 3" />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="weight" stroke="#8884d8" />
                    <Line type="monotone" dataKey="chest" stroke="#82ca9d" />
                    <Line type="monotone" dataKey="waist" stroke="#ffc658" />
                    <Line type="monotone" dataKey="hips" stroke="#ff7300" />
                  </LineChart>
                </div>
              )}
            </>
          )}
        </div>
      )}
      
      {activeTab === 'favorites' && (
        <div style={styles.tabContent}>
          {loading.favorites ? (
            <div style={styles.loading}>Загрузка...</div>
          ) : favorites.length === 0 ? (
            <p style={styles.emptyMessage}>У вас пока нет избранных тренировок</p>
          ) : (
            <div style={styles.favoritesGrid}>
              {favorites.map(workout => (
                <div key={workout.id} style={styles.favoriteCard}>
                  <img 
                    src={workout.imageUrl || 'https://via.placeholder.com/300x200'} 
                    alt={workout.name}
                    style={styles.favoriteImage}
                  />
                  <div style={styles.favoriteContent}>
                    <h3>{workout.name}</h3>
                    <p>{workout.duration} мин • {
                      workout.level === 'beginner' ? 'Новичок' : 
                      workout.level === 'intermediate' ? 'Средний' : 'Продвинутый'
                    }</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

const styles = {
  container: {
    padding: '20px'
  },
  title: {
    fontSize: '36px',
    marginBottom: '30px'
  },
  tabs: {
    display: 'flex',
    gap: '10px',
    marginBottom: '30px',
    borderBottom: '1px solid var(--border-color)',
    paddingBottom: '10px',
    flexWrap: 'wrap'
  },
  tab: {
    padding: '10px 20px',
    background: 'none',
    border: 'none',
    color: 'var(--text-primary)',
    cursor: 'pointer',
    fontSize: '16px',
    borderRadius: '5px'
  },
  activeTab: {
    borderBottom: '2px solid var(--accent-color)',
    color: 'var(--accent-color)'
  },
  tabContent: {
    padding: '20px 0'
  },
  loading: {
    textAlign: 'center',
    padding: '50px',
    fontSize: '18px',
    color: 'var(--text-primary)'
  },
  emptyMessage: {
    textAlign: 'center',
    padding: '50px',
    fontSize: '16px',
    color: 'var(--text-primary)',
    opacity: 0.7
  },
  profileInfo: {
    backgroundColor: 'var(--bg-secondary)',
    padding: '30px',
    borderRadius: '10px',
    '& p': {
      marginBottom: '10px',
      fontSize: '16px'
    }
  },
  form: {
    backgroundColor: 'var(--bg-secondary)',
    padding: '30px',
    borderRadius: '10px',
    maxWidth: '500px'
  },
  formGroup: {
    marginBottom: '15px',
    '& label': {
      display: 'block',
      marginBottom: '5px',
      fontWeight: 'bold'
    },
    '& input, & textarea': {
      width: '100%',
      padding: '10px',
      border: '1px solid var(--border-color)',
      borderRadius: '5px',
      backgroundColor: 'var(--bg-primary)',
      color: 'var(--text-primary)',
      '&.error-input': {
        borderColor: 'var(--error-color)'
      }
    },
    '& .error': {
      color: 'var(--error-color)',
      fontSize: '14px',
      marginTop: '5px',
      display: 'block'
    }
  },
  hint: {
    display: 'block',
    fontSize: '12px',
    color: 'var(--text-primary)',
    opacity: 0.7,
    marginTop: '5px'
  },
  formActions: {
    display: 'flex',
    gap: '10px',
    marginTop: '20px'
  },
  editButton: {
    marginTop: '20px'
  },
  stats: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '20px',
    marginBottom: '30px'
  },
  statCard: {
    backgroundColor: 'var(--bg-secondary)',
    padding: '20px',
    borderRadius: '10px',
    textAlign: 'center'
  },
  statValue: {
    fontSize: '32px',
    fontWeight: 'bold',
    color: 'var(--accent-color)',
    marginTop: '10px'
  },
  chart: {
    backgroundColor: 'var(--bg-secondary)',
    padding: '20px',
    borderRadius: '10px',
    overflowX: 'auto',
    marginTop: '20px'
  },
  addButton: {
    marginBottom: '20px'
  },
  favoritesGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
    gap: '20px'
  },
  favoriteCard: {
    backgroundColor: 'var(--bg-secondary)',
    borderRadius: '10px',
    overflow: 'hidden'
  },
  favoriteImage: {
    width: '100%',
    height: '150px',
    objectFit: 'cover'
  },
  favoriteContent: {
    padding: '15px'
  }
}

export default Profile