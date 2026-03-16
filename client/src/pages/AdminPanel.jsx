import { useState, useEffect } from 'react'
import axios from 'axios'
import toast from 'react-hot-toast'
import { 
  FaUsers, FaDumbbell, FaCalendarAlt, FaStar, FaBars, FaTimes,
  FaEdit, FaTrash, FaCheck, FaTimes as FaClose, FaPlus
} from 'react-icons/fa'

const AdminPanel = () => {
  const [activeTab, setActiveTab] = useState('users')
  const [users, setUsers] = useState([])
  const [exercises, setExercises] = useState([])
  const [workouts, setWorkouts] = useState([])
  const [reviews, setReviews] = useState([])
  const [stats, setStats] = useState({})
  const [editingItem, setEditingItem] = useState(null)
  const [formData, setFormData] = useState({})
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768)
  const [showAddForm, setShowAddForm] = useState(false)

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768)
      if (window.innerWidth > 768) {
        setIsMobileMenuOpen(false)
      }
    }

    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  useEffect(() => {
    fetchStats()
    if (activeTab === 'users') fetchUsers()
    if (activeTab === 'exercises') fetchExercises()
    if (activeTab === 'workouts') fetchWorkouts()
    if (activeTab === 'reviews') fetchReviews()
  }, [activeTab])

  const fetchStats = async () => {
    try {
      const response = await axios.get('/api/admin/stats')
      setStats(response.data)
    } catch (error) {
      console.error('Error fetching stats:', error)
    }
  }

  const fetchUsers = async () => {
    try {
      const response = await axios.get('/api/admin/users')
      setUsers(response.data)
    } catch (error) {
      console.error('Error fetching users:', error)
    }
  }

  const fetchExercises = async () => {
    try {
      const response = await axios.get('/api/exercises')
      setExercises(response.data)
    } catch (error) {
      console.error('Error fetching exercises:', error)
    }
  }

  const fetchWorkouts = async () => {
    try {
      const response = await axios.get('/api/workouts')
      setWorkouts(response.data)
    } catch (error) {
      console.error('Error fetching workouts:', error)
    }
  }

  const fetchReviews = async () => {
    try {
      const response = await axios.get('/api/reviews/pending')
      setReviews(response.data)
    } catch (error) {
      console.error('Error fetching reviews:', error)
    }
  }

  const handleDelete = async (type, id) => {
    if (!window.confirm('Вы уверены, что хотите удалить эту запись?')) return
    
    try {
      await axios.delete(`/api/admin/${type}/${id}`)
      toast.success('Запись успешно удалена')
      if (type === 'users') fetchUsers()
      if (type === 'exercises') fetchExercises()
      if (type === 'workouts') fetchWorkouts()
      if (type === 'reviews') fetchReviews()
    } catch (error) {
      toast.error('Ошибка при удалении')
    }
  }

  const handleUpdate = async (type, id) => {
    try {
      await axios.put(`/api/admin/${type}/${id}`, formData)
      setEditingItem(null)
      setFormData({})
      toast.success('Запись успешно обновлена')
      if (type === 'users') fetchUsers()
      if (type === 'exercises') fetchExercises()
      if (type === 'workouts') fetchWorkouts()
    } catch (error) {
      toast.error('Ошибка при обновлении')
    }
  }

  const handleCreate = async (type) => {
    try {
      await axios.post(`/api/admin/${type}`, formData)
      setShowAddForm(false)
      setFormData({})
      toast.success('Запись успешно создана')
      if (type === 'exercises') fetchExercises()
      if (type === 'workouts') fetchWorkouts()
    } catch (error) {
      toast.error('Ошибка при создании')
    }
  }

  const handleApproveReview = async (id) => {
    try {
      await axios.put(`/api/reviews/${id}/approve`)
      fetchReviews()
      toast.success('Отзыв опубликован')
    } catch (error) {
      toast.error('Ошибка при публикации отзыва')
    }
  }

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen)
  }

  const selectTab = (tab) => {
    setActiveTab(tab)
    setIsMobileMenuOpen(false)
    setShowAddForm(false)
    setEditingItem(null)
  }

  const getTabIcon = (tab) => {
    switch(tab) {
      case 'users': return <FaUsers size={20} />;
      case 'exercises': return <FaDumbbell size={20} />;
      case 'workouts': return <FaCalendarAlt size={20} />;
      case 'reviews': return <FaStar size={20} />;
      default: return null;
    }
  }

  const renderUserForm = (user = null) => {
    const isEditing = user !== null;
    const data = isEditing ? { ...user, ...formData } : formData;

    return (
      <div style={styles.formContainer}>
        <h3 style={styles.formTitle}>
          {isEditing ? 'Редактирование пользователя' : 'Создание пользователя'}
        </h3>
        <div style={styles.form}>
          <div style={styles.formGroup}>
            <label>Имя</label>
            <input
              type="text"
              value={data.firstName || ''}
              onChange={(e) => setFormData({...data, firstName: e.target.value})}
              placeholder="Введите имя"
            />
          </div>
          <div style={styles.formGroup}>
            <label>Фамилия</label>
            <input
              type="text"
              value={data.lastName || ''}
              onChange={(e) => setFormData({...data, lastName: e.target.value})}
              placeholder="Введите фамилию"
            />
          </div>
          <div style={styles.formGroup}>
            <label>Email</label>
            <input
              type="email"
              value={data.email || ''}
              onChange={(e) => setFormData({...data, email: e.target.value})}
              placeholder="Введите email"
            />
          </div>
          {!isEditing && (
            <div style={styles.formGroup}>
              <label>Пароль</label>
              <input
                type="password"
                value={data.password || ''}
                onChange={(e) => setFormData({...data, password: e.target.value})}
                placeholder="Введите пароль"
              />
            </div>
          )}
          <div style={styles.formGroup}>
            <label>Роль</label>
            <select
              value={data.role || 'user'}
              onChange={(e) => setFormData({...data, role: e.target.value})}
            >
              <option value="user">Пользователь</option>
              <option value="trainer">Тренер</option>
              <option value="admin">Администратор</option>
            </select>
          </div>
          <div style={styles.formGroup}>
            <label>Уровень подготовки</label>
            <select
              value={data.fitnessLevel || 'beginner'}
              onChange={(e) => setFormData({...data, fitnessLevel: e.target.value})}
            >
              <option value="beginner">Новичок</option>
              <option value="intermediate">Средний</option>
              <option value="advanced">Продвинутый</option>
            </select>
          </div>
          <div style={styles.formGroup}>
            <label>Вес (кг)</label>
            <input
              type="number"
              step="0.1"
              value={data.weight || ''}
              onChange={(e) => setFormData({...data, weight: e.target.value})}
              placeholder="Введите вес"
            />
          </div>
          <div style={styles.formGroup}>
            <label>Рост (см)</label>
            <input
              type="number"
              step="0.1"
              value={data.height || ''}
              onChange={(e) => setFormData({...data, height: e.target.value})}
              placeholder="Введите рост"
            />
          </div>
          <div style={styles.formActions}>
            <button 
              onClick={() => isEditing ? handleUpdate('users', user.id) : handleCreate('users')}
              style={styles.saveButton}
            >
              <FaCheck size={14} />
              Сохранить
            </button>
            <button 
              onClick={() => {
                setEditingItem(null)
                setShowAddForm(false)
                setFormData({})
              }}
              style={styles.cancelButton}
            >
              <FaClose size={14} />
              Отмена
            </button>
          </div>
        </div>
      </div>
    );
  };

  const renderExerciseForm = (exercise = null) => {
    const isEditing = exercise !== null;
    const data = isEditing ? { ...exercise, ...formData } : formData;

    return (
      <div style={styles.formContainer}>
        <h3 style={styles.formTitle}>
          {isEditing ? 'Редактирование упражнения' : 'Создание упражнения'}
        </h3>
        <div style={styles.form}>
          <div style={styles.formGroup}>
            <label>Название</label>
            <input
              type="text"
              value={data.name || ''}
              onChange={(e) => setFormData({...data, name: e.target.value})}
              placeholder="Введите название"
            />
          </div>
          <div style={styles.formGroup}>
            <label>Описание</label>
            <textarea
              value={data.description || ''}
              onChange={(e) => setFormData({...data, description: e.target.value})}
              placeholder="Введите описание"
              rows="3"
            />
          </div>
          <div style={styles.formGroup}>
            <label>Категория</label>
            <select
              value={data.category || 'strength'}
              onChange={(e) => setFormData({...data, category: e.target.value})}
            >
              <option value="strength">Силовое</option>
              <option value="cardio">Кардио</option>
              <option value="stretching">Растяжка</option>
              <option value="other">Другое</option>
            </select>
          </div>
          <div style={styles.formGroup}>
            <label>Группа мышц</label>
            <input
              type="text"
              value={data.muscleGroup || ''}
              onChange={(e) => setFormData({...data, muscleGroup: e.target.value})}
              placeholder="Например: Грудь, спина, ноги"
            />
          </div>
          <div style={styles.formGroup}>
            <label>Сложность</label>
            <select
              value={data.difficulty || 'beginner'}
              onChange={(e) => setFormData({...data, difficulty: e.target.value})}
            >
              <option value="beginner">Новичок</option>
              <option value="intermediate">Средний</option>
              <option value="advanced">Продвинутый</option>
            </select>
          </div>
          <div style={styles.formGroup}>
            <label>Инвентарь</label>
            <input
              type="text"
              value={data.equipment || ''}
              onChange={(e) => setFormData({...data, equipment: e.target.value})}
              placeholder="Например: Гантели, штанга, коврик"
            />
          </div>
          <div style={styles.formGroup}>
            <label>URL изображения</label>
            <input
              type="text"
              value={data.imageUrl || ''}
              onChange={(e) => setFormData({...data, imageUrl: e.target.value})}
              placeholder="https://example.com/image.jpg"
            />
          </div>
          <div style={styles.formGroup}>
            <label>URL видео</label>
            <input
              type="text"
              value={data.videoUrl || ''}
              onChange={(e) => setFormData({...data, videoUrl: e.target.value})}
              placeholder="https://example.com/video.mp4"
            />
          </div>
          <div style={styles.formGroup}>
            <label>Инструкция</label>
            <textarea
              value={data.instructions || ''}
              onChange={(e) => setFormData({...data, instructions: e.target.value})}
              placeholder="Опишите технику выполнения"
              rows="4"
            />
          </div>
          <div style={styles.formGroup}>
            <label>Частые ошибки</label>
            <textarea
              value={data.commonMistakes || ''}
              onChange={(e) => setFormData({...data, commonMistakes: e.target.value})}
              placeholder="Опишите частые ошибки"
              rows="3"
            />
          </div>
          <div style={styles.formActions}>
            <button 
              onClick={() => isEditing ? handleUpdate('exercises', exercise.id) : handleCreate('exercises')}
              style={styles.saveButton}
            >
              <FaCheck size={14} />
              Сохранить
            </button>
            <button 
              onClick={() => {
                setEditingItem(null)
                setShowAddForm(false)
                setFormData({})
              }}
              style={styles.cancelButton}
            >
              <FaClose size={14} />
              Отмена
            </button>
          </div>
        </div>
      </div>
    );
  };

  const renderWorkoutForm = (workout = null) => {
    const isEditing = workout !== null;
    const data = isEditing ? { ...workout, ...formData } : formData;

    return (
      <div style={styles.formContainer}>
        <h3 style={styles.formTitle}>
          {isEditing ? 'Редактирование тренировки' : 'Создание тренировки'}
        </h3>
        <div style={styles.form}>
          <div style={styles.formGroup}>
            <label>Название</label>
            <input
              type="text"
              value={data.name || ''}
              onChange={(e) => setFormData({...data, name: e.target.value})}
              placeholder="Введите название"
            />
          </div>
          <div style={styles.formGroup}>
            <label>Описание</label>
            <textarea
              value={data.description || ''}
              onChange={(e) => setFormData({...data, description: e.target.value})}
              placeholder="Введите описание"
              rows="3"
            />
          </div>
          <div style={styles.formGroup}>
            <label>URL изображения</label>
            <input
              type="text"
              value={data.imageUrl || ''}
              onChange={(e) => setFormData({...data, imageUrl: e.target.value})}
              placeholder="https://example.com/image.jpg"
            />
          </div>
          <div style={styles.formGroup}>
            <label>Длительность (минуты)</label>
            <input
              type="number"
              value={data.duration || ''}
              onChange={(e) => setFormData({...data, duration: e.target.value})}
              placeholder="Например: 45"
            />
          </div>
          <div style={styles.formGroup}>
            <label>Уровень</label>
            <select
              value={data.level || 'beginner'}
              onChange={(e) => setFormData({...data, level: e.target.value})}
            >
              <option value="beginner">Новичок</option>
              <option value="intermediate">Средний</option>
              <option value="advanced">Продвинутый</option>
            </select>
          </div>
          <div style={styles.formGroup}>
            <label>Категория</label>
            <input
              type="text"
              value={data.category || ''}
              onChange={(e) => setFormData({...data, category: e.target.value})}
              placeholder="Например: Силовая, кардио, растяжка"
            />
          </div>
          <div style={styles.formActions}>
            <button 
              onClick={() => isEditing ? handleUpdate('workouts', workout.id) : handleCreate('workouts')}
              style={styles.saveButton}
            >
              <FaCheck size={14} />
              Сохранить
            </button>
            <button 
              onClick={() => {
                setEditingItem(null)
                setShowAddForm(false)
                setFormData({})
              }}
              style={styles.cancelButton}
            >
              <FaClose size={14} />
              Отмена
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="container" style={styles.container}>
      <h1 style={styles.title}>Панель администратора</h1>
      
      {/* Статистика */}
      <div style={styles.stats}>
        <div style={styles.statCard}>
          <FaUsers size={24} style={styles.statIcon} />
          <div>
            <h3>Пользователи</h3>
            <p style={styles.statValue}>{stats.totalUsers || 0}</p>
          </div>
        </div>
        <div style={styles.statCard}>
          <FaDumbbell size={24} style={styles.statIcon} />
          <div>
            <h3>Упражнения</h3>
            <p style={styles.statValue}>{stats.totalExercises || 0}</p>
          </div>
        </div>
        <div style={styles.statCard}>
          <FaCalendarAlt size={24} style={styles.statIcon} />
          <div>
            <h3>Тренировки</h3>
            <p style={styles.statValue}>{stats.totalWorkouts || 0}</p>
          </div>
        </div>
        <div style={styles.statCard}>
          <FaStar size={24} style={styles.statIcon} />
          <div>
            <h3>Отзывы</h3>
            <p style={styles.statValue}>{stats.pendingReviews || 0}</p>
          </div>
        </div>
      </div>
      
      {/* Навигация для мобильных */}
      {isMobile && (
        <div style={styles.mobileNav}>
          <button onClick={toggleMobileMenu} style={styles.mobileMenuButton}>
            {isMobileMenuOpen ? <FaTimes size={24} /> : <FaBars size={24} />}
            <span>Меню управления</span>
          </button>
          
          {isMobileMenuOpen && (
            <div style={styles.mobileMenu}>
              <button
                style={{...styles.mobileTab, ...(activeTab === 'users' && styles.activeMobileTab)}}
                onClick={() => selectTab('users')}
              >
                <FaUsers size={20} />
                Пользователи
              </button>
              <button
                style={{...styles.mobileTab, ...(activeTab === 'exercises' && styles.activeMobileTab)}}
                onClick={() => selectTab('exercises')}
              >
                <FaDumbbell size={20} />
                Упражнения
              </button>
              <button
                style={{...styles.mobileTab, ...(activeTab === 'workouts' && styles.activeMobileTab)}}
                onClick={() => selectTab('workouts')}
              >
                <FaCalendarAlt size={20} />
                Тренировки
              </button>
              <button
                style={{...styles.mobileTab, ...(activeTab === 'reviews' && styles.activeMobileTab)}}
                onClick={() => selectTab('reviews')}
              >
                <FaStar size={20} />
                Отзывы
              </button>
            </div>
          )}
        </div>
      )}
      
      {/* Навигация для десктопа */}
      {!isMobile && (
        <div style={styles.tabs}>
          <button
            style={{...styles.tab, ...(activeTab === 'users' && styles.activeTab)}}
            onClick={() => selectTab('users')}
          >
            <FaUsers size={18} />
            <span>Пользователи</span>
          </button>
          <button
            style={{...styles.tab, ...(activeTab === 'exercises' && styles.activeTab)}}
            onClick={() => selectTab('exercises')}
          >
            <FaDumbbell size={18} />
            <span>Упражнения</span>
          </button>
          <button
            style={{...styles.tab, ...(activeTab === 'workouts' && styles.activeTab)}}
            onClick={() => selectTab('workouts')}
          >
            <FaCalendarAlt size={18} />
            <span>Тренировки</span>
          </button>
          <button
            style={{...styles.tab, ...(activeTab === 'reviews' && styles.activeTab)}}
            onClick={() => selectTab('reviews')}
          >
            <FaStar size={18} />
            <span>Отзывы</span>
          </button>
        </div>
      )}
      
      {/* Контент вкладок */}
      <div style={styles.content}>
        {/* ПОЛЬЗОВАТЕЛИ */}
        {activeTab === 'users' && (
          <div style={styles.tableContainer}>
            <div style={styles.header}>
              <h2 style={styles.sectionTitle}>
                <FaUsers size={24} />
                Управление пользователями
              </h2>
              <button 
                onClick={() => {
                  setShowAddForm(!showAddForm)
                  setEditingItem(null)
                  setFormData({ role: 'user', fitnessLevel: 'beginner' })
                }}
                style={styles.addButton}
              >
                <FaPlus size={16} />
                Добавить пользователя
              </button>
            </div>

            {showAddForm && renderUserForm()}
            
            <div style={styles.tableWrapper}>
              <table style={styles.table}>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Имя</th>
                    <th>Email</th>
                    <th>Роль</th>
                    <th>Уровень</th>
                    <th>Действия</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(user => (
                    <tr key={user.id}>
                      {editingItem === user.id ? (
                        <>
                          <td data-label="ID">{user.id}</td>
                          <td data-label="Имя">
                            <input
                              type="text"
                              value={formData.firstName || user.firstName}
                              onChange={(e) => setFormData({...formData, firstName: e.target.value})}
                              style={styles.editInput}
                            />
                            <input
                              type="text"
                              value={formData.lastName || user.lastName}
                              onChange={(e) => setFormData({...formData, lastName: e.target.value})}
                              style={styles.editInput}
                            />
                          </td>
                          <td data-label="Email">
                            <input
                              type="email"
                              value={formData.email || user.email}
                              onChange={(e) => setFormData({...formData, email: e.target.value})}
                              style={styles.editInput}
                            />
                          </td>
                          <td data-label="Роль">
                            <select
                              value={formData.role || user.role}
                              onChange={(e) => setFormData({...formData, role: e.target.value})}
                              style={styles.editSelect}
                            >
                              <option value="user">Пользователь</option>
                              <option value="trainer">Тренер</option>
                              <option value="admin">Админ</option>
                            </select>
                          </td>
                          <td data-label="Уровень">
                            <select
                              value={formData.fitnessLevel || user.fitnessLevel}
                              onChange={(e) => setFormData({...formData, fitnessLevel: e.target.value})}
                              style={styles.editSelect}
                            >
                              <option value="beginner">Новичок</option>
                              <option value="intermediate">Средний</option>
                              <option value="advanced">Продвинутый</option>
                            </select>
                          </td>
                          <td data-label="Действия" style={styles.actions}>
                            <button 
                              onClick={() => handleUpdate('users', user.id)}
                              style={styles.saveButton}
                            >
                              <FaCheck size={14} />
                            </button>
                            <button 
                              onClick={() => {
                                setEditingItem(null)
                                setFormData({})
                              }}
                              style={styles.cancelButton}
                            >
                              <FaClose size={14} />
                            </button>
                          </td>
                        </>
                      ) : (
                        <>
                          <td data-label="ID">{user.id}</td>
                          <td data-label="Имя">{user.firstName} {user.lastName}</td>
                          <td data-label="Email">{user.email}</td>
                          <td data-label="Роль">
                            <span style={styles.roleBadge}>{user.role}</span>
                          </td>
                          <td data-label="Уровень">
                            <span style={styles.difficultyBadge(user.fitnessLevel)}>
                              {user.fitnessLevel === 'beginner' ? 'Новичок' : 
                               user.fitnessLevel === 'intermediate' ? 'Средний' : 'Продвинутый'}
                            </span>
                          </td>
                          <td data-label="Действия" style={styles.actions}>
                            <button 
                              onClick={() => {
                                setEditingItem(user.id)
                                setFormData({
                                  firstName: user.firstName,
                                  lastName: user.lastName,
                                  email: user.email,
                                  role: user.role,
                                  fitnessLevel: user.fitnessLevel
                                })
                              }}
                              style={styles.editButton}
                            >
                              <FaEdit size={14} />
                            </button>
                            <button 
                              onClick={() => handleDelete('users', user.id)}
                              style={styles.deleteButton}
                            >
                              <FaTrash size={14} />
                            </button>
                          </td>
                        </>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
        
        {/* УПРАЖНЕНИЯ */}
        {activeTab === 'exercises' && (
          <div style={styles.tableContainer}>
            <div style={styles.header}>
              <h2 style={styles.sectionTitle}>
                <FaDumbbell size={24} />
                Управление упражнениями
              </h2>
              <button 
                onClick={() => {
                  setShowAddForm(!showAddForm)
                  setEditingItem(null)
                  setFormData({ category: 'strength', difficulty: 'beginner' })
                }}
                style={styles.addButton}
              >
                <FaPlus size={16} />
                Добавить упражнение
              </button>
            </div>

            {showAddForm && renderExerciseForm()}
            
            <div style={styles.tableWrapper}>
              <table style={styles.table}>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Название</th>
                    <th>Категория</th>
                    <th>Группа мышц</th>
                    <th>Сложность</th>
                    <th>Инвентарь</th>
                    <th>Действия</th>
                  </tr>
                </thead>
                <tbody>
                  {exercises.map(exercise => (
                    <tr key={exercise.id}>
                      {editingItem === exercise.id ? (
                        <>
                          <td data-label="ID">{exercise.id}</td>
                          <td data-label="Название">
                            <input
                              type="text"
                              value={formData.name || exercise.name}
                              onChange={(e) => setFormData({...formData, name: e.target.value})}
                              style={styles.editInput}
                            />
                          </td>
                          <td data-label="Категория">
                            <select
                              value={formData.category || exercise.category}
                              onChange={(e) => setFormData({...formData, category: e.target.value})}
                              style={styles.editSelect}
                            >
                              <option value="strength">Силовое</option>
                              <option value="cardio">Кардио</option>
                              <option value="stretching">Растяжка</option>
                              <option value="other">Другое</option>
                            </select>
                          </td>
                          <td data-label="Группа мышц">
                            <input
                              type="text"
                              value={formData.muscleGroup || exercise.muscleGroup || ''}
                              onChange={(e) => setFormData({...formData, muscleGroup: e.target.value})}
                              style={styles.editInput}
                            />
                          </td>
                          <td data-label="Сложность">
                            <select
                              value={formData.difficulty || exercise.difficulty}
                              onChange={(e) => setFormData({...formData, difficulty: e.target.value})}
                              style={styles.editSelect}
                            >
                              <option value="beginner">Новичок</option>
                              <option value="intermediate">Средний</option>
                              <option value="advanced">Продвинутый</option>
                            </select>
                          </td>
                          <td data-label="Инвентарь">
                            <input
                              type="text"
                              value={formData.equipment || exercise.equipment || ''}
                              onChange={(e) => setFormData({...formData, equipment: e.target.value})}
                              style={styles.editInput}
                            />
                          </td>
                          <td data-label="Действия" style={styles.actions}>
                            <button 
                              onClick={() => handleUpdate('exercises', exercise.id)}
                              style={styles.saveButton}
                            >
                              <FaCheck size={14} />
                            </button>
                            <button 
                              onClick={() => {
                                setEditingItem(null)
                                setFormData({})
                              }}
                              style={styles.cancelButton}
                            >
                              <FaClose size={14} />
                            </button>
                          </td>
                        </>
                      ) : (
                        <>
                          <td data-label="ID">{exercise.id}</td>
                          <td data-label="Название">{exercise.name}</td>
                          <td data-label="Категория">{exercise.category}</td>
                          <td data-label="Группа мышц">{exercise.muscleGroup || '—'}</td>
                          <td data-label="Сложность">
                            <span style={styles.difficultyBadge(exercise.difficulty)}>
                              {exercise.difficulty === 'beginner' ? 'Новичок' : 
                               exercise.difficulty === 'intermediate' ? 'Средний' : 'Продвинутый'}
                            </span>
                          </td>
                          <td data-label="Инвентарь">{exercise.equipment || '—'}</td>
                          <td data-label="Действия" style={styles.actions}>
                            <button 
                              onClick={() => {
                                setEditingItem(exercise.id)
                                setFormData({
                                  name: exercise.name,
                                  category: exercise.category,
                                  muscleGroup: exercise.muscleGroup,
                                  difficulty: exercise.difficulty,
                                  equipment: exercise.equipment
                                })
                              }}
                              style={styles.editButton}
                            >
                              <FaEdit size={14} />
                            </button>
                            <button 
                              onClick={() => handleDelete('exercises', exercise.id)}
                              style={styles.deleteButton}
                            >
                              <FaTrash size={14} />
                            </button>
                          </td>
                        </>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
        
        {/* ТРЕНИРОВКИ */}
        {activeTab === 'workouts' && (
          <div style={styles.tableContainer}>
            <div style={styles.header}>
              <h2 style={styles.sectionTitle}>
                <FaCalendarAlt size={24} />
                Управление тренировками
              </h2>
              <button 
                onClick={() => {
                  setShowAddForm(!showAddForm)
                  setEditingItem(null)
                  setFormData({ level: 'beginner' })
                }}
                style={styles.addButton}
              >
                <FaPlus size={16} />
                Добавить тренировку
              </button>
            </div>

            {showAddForm && renderWorkoutForm()}
            
            <div style={styles.tableWrapper}>
              <table style={styles.table}>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Название</th>
                    <th>Длительность</th>
                    <th>Уровень</th>
                    <th>Категория</th>
                    <th>Действия</th>
                  </tr>
                </thead>
                <tbody>
                  {workouts.map(workout => (
                    <tr key={workout.id}>
                      {editingItem === workout.id ? (
                        <>
                          <td data-label="ID">{workout.id}</td>
                          <td data-label="Название">
                            <input
                              type="text"
                              value={formData.name || workout.name}
                              onChange={(e) => setFormData({...formData, name: e.target.value})}
                              style={styles.editInput}
                            />
                          </td>
                          <td data-label="Длительность">
                            <input
                              type="number"
                              value={formData.duration || workout.duration || ''}
                              onChange={(e) => setFormData({...formData, duration: e.target.value})}
                              style={styles.editInput}
                            />
                          </td>
                          <td data-label="Уровень">
                            <select
                              value={formData.level || workout.level}
                              onChange={(e) => setFormData({...formData, level: e.target.value})}
                              style={styles.editSelect}
                            >
                              <option value="beginner">Новичок</option>
                              <option value="intermediate">Средний</option>
                              <option value="advanced">Продвинутый</option>
                            </select>
                          </td>
                          <td data-label="Категория">
                            <input
                              type="text"
                              value={formData.category || workout.category || ''}
                              onChange={(e) => setFormData({...formData, category: e.target.value})}
                              style={styles.editInput}
                            />
                          </td>
                          <td data-label="Действия" style={styles.actions}>
                            <button 
                              onClick={() => handleUpdate('workouts', workout.id)}
                              style={styles.saveButton}
                            >
                              <FaCheck size={14} />
                            </button>
                            <button 
                              onClick={() => {
                                setEditingItem(null)
                                setFormData({})
                              }}
                              style={styles.cancelButton}
                            >
                              <FaClose size={14} />
                            </button>
                          </td>
                        </>
                      ) : (
                        <>
                          <td data-label="ID">{workout.id}</td>
                          <td data-label="Название">{workout.name}</td>
                          <td data-label="Длительность">{workout.duration} мин</td>
                          <td data-label="Уровень">
                            <span style={styles.difficultyBadge(workout.level)}>
                              {workout.level === 'beginner' ? 'Новичок' : 
                               workout.level === 'intermediate' ? 'Средний' : 'Продвинутый'}
                            </span>
                          </td>
                          <td data-label="Категория">{workout.category || '—'}</td>
                          <td data-label="Действия" style={styles.actions}>
                            <button 
                              onClick={() => {
                                setEditingItem(workout.id)
                                setFormData({
                                  name: workout.name,
                                  duration: workout.duration,
                                  level: workout.level,
                                  category: workout.category
                                })
                              }}
                              style={styles.editButton}
                            >
                              <FaEdit size={14} />
                            </button>
                            <button 
                              onClick={() => handleDelete('workouts', workout.id)}
                              style={styles.deleteButton}
                            >
                              <FaTrash size={14} />
                            </button>
                          </td>
                        </>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
        
        {/* ОТЗЫВЫ */}
        {activeTab === 'reviews' && (
          <div style={styles.tableContainer}>
            <div style={styles.header}>
              <h2 style={styles.sectionTitle}>
                <FaStar size={24} />
                Модерация отзывов
              </h2>
            </div>
            
            <div style={styles.tableWrapper}>
              <table style={styles.table}>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>ФИО</th>
                    <th>Email</th>
                    <th>Комментарий</th>
                    <th>Действия</th>
                  </tr>
                </thead>
                <tbody>
                  {reviews.map(review => (
                    <tr key={review.id}>
                      <td data-label="ID">{review.id}</td>
                      <td data-label="ФИО">{review.fullName}</td>
                      <td data-label="Email">{review.email}</td>
                      <td data-label="Комментарий" style={styles.commentCell}>
                        {review.comment}
                      </td>
                      <td data-label="Действия" style={styles.actions}>
                        <button 
                          onClick={() => handleApproveReview(review.id)}
                          style={styles.approveButton}
                        >
                          <FaCheck size={14} />
                          Одобрить
                        </button>
                        <button 
                          onClick={() => handleDelete('reviews', review.id)}
                          style={styles.deleteButton}
                        >
                          <FaTrash size={14} />
                          Отклонить
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

const styles = {
  container: {
    padding: '20px',
    maxWidth: '1200px',
    margin: '0 auto'
  },
  title: {
    fontSize: '36px',
    marginBottom: '30px',
    '@media (max-width: 768px)': {
      fontSize: '28px',
      marginBottom: '20px',
      padding: '0 15px'
    }
  },
  stats: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '20px',
    marginBottom: '30px',
    '@media (max-width: 768px)': {
      gridTemplateColumns: 'repeat(2, 1fr)',
      gap: '10px',
      padding: '0 15px'
    },
    '@media (max-width: 480px)': {
      gridTemplateColumns: '1fr'
    }
  },
  statCard: {
    backgroundColor: 'var(--bg-secondary)',
    padding: '20px',
    borderRadius: '10px',
    display: 'flex',
    alignItems: 'center',
    gap: '15px',
    transition: 'transform 0.3s',
    ':hover': {
      transform: 'translateY(-5px)'
    },
    '@media (max-width: 768px)': {
      padding: '15px'
    }
  },
  statIcon: {
    color: 'var(--accent-color)'
  },
  statValue: {
    fontSize: '24px',
    fontWeight: 'bold',
    color: 'var(--accent-color)',
    margin: '5px 0 0',
    '@media (max-width: 768px)': {
      fontSize: '20px'
    }
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px',
    flexWrap: 'wrap',
    gap: '15px',
    '@media (max-width: 768px)': {
      flexDirection: 'column',
      alignItems: 'stretch',
      padding: '0 15px'
    }
  },
  sectionTitle: {
    fontSize: '24px',
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    margin: 0,
    '@media (max-width: 768px)': {
      fontSize: '20px'
    }
  },
  addButton: {
    padding: '10px 20px',
    backgroundColor: 'var(--accent-color)',
    color: 'white',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '14px',
    transition: 'background-color 0.3s',
    ':hover': {
      backgroundColor: 'var(--accent-hover)'
    },
    '@media (max-width: 768px)': {
      width: '100%',
      justifyContent: 'center'
    }
  },
  formContainer: {
    backgroundColor: 'var(--bg-primary)',
    padding: '20px',
    borderRadius: '10px',
    marginBottom: '20px',
    border: '1px solid var(--border-color)',
    '@media (max-width: 768px)': {
      margin: '0 15px 20px',
      padding: '15px'
    }
  },
  formTitle: {
    fontSize: '18px',
    marginBottom: '15px',
    color: 'var(--accent-color)'
  },
  form: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '15px'
  },
  formGroup: {
    '& label': {
      display: 'block',
      marginBottom: '5px',
      fontSize: '14px',
      fontWeight: 'bold'
    },
    '& input, & select, & textarea': {
      width: '100%',
      padding: '8px',
      border: '1px solid var(--border-color)',
      borderRadius: '5px',
      backgroundColor: 'var(--bg-secondary)',
      color: 'var(--text-primary)',
      fontSize: '14px'
    },
    '& textarea': {
      resize: 'vertical',
      minHeight: '80px'
    }
  },
  formActions: {
    gridColumn: '1 / -1',
    display: 'flex',
    gap: '10px',
    justifyContent: 'flex-end',
    marginTop: '10px',
    '@media (max-width: 768px)': {
      flexDirection: 'column'
    }
  },
  mobileNav: {
    marginBottom: '20px',
    padding: '0 15px'
  },
  mobileMenuButton: {
    width: '100%',
    padding: '15px',
    backgroundColor: 'var(--bg-secondary)',
    border: '1px solid var(--border-color)',
    borderRadius: '10px',
    color: 'var(--text-primary)',
    fontSize: '16px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    cursor: 'pointer'
  },
  mobileMenu: {
    marginTop: '10px',
    backgroundColor: 'var(--bg-secondary)',
    borderRadius: '10px',
    overflow: 'hidden',
    border: '1px solid var(--border-color)'
  },
  mobileTab: {
    width: '100%',
    padding: '15px',
    backgroundColor: 'transparent',
    border: 'none',
    borderBottom: '1px solid var(--border-color)',
    color: 'var(--text-primary)',
    fontSize: '16px',
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    cursor: 'pointer',
    transition: 'background-color 0.3s',
    ':last-child': {
      borderBottom: 'none'
    },
    ':hover': {
      backgroundColor: 'var(--bg-primary)'
    }
  },
  activeMobileTab: {
    backgroundColor: 'var(--accent-color)',
    color: 'white',
    ':hover': {
      backgroundColor: 'var(--accent-hover)'
    }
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
    borderRadius: '5px',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    transition: 'all 0.3s',
    ':hover': {
      backgroundColor: 'var(--bg-secondary)'
    }
  },
  activeTab: {
    borderBottom: '2px solid var(--accent-color)',
    color: 'var(--accent-color)'
  },
  content: {
    padding: '20px 0'
  },
  tableContainer: {
    backgroundColor: 'var(--bg-secondary)',
    borderRadius: '10px',
    padding: '20px',
    '@media (max-width: 768px)': {
      padding: '10px',
      margin: '0 15px'
    }
  },
  tableWrapper: {
    overflowX: 'auto',
    '@media (max-width: 768px)': {
      margin: '0 -10px'
    }
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    minWidth: '800px',
    '@media (max-width: 768px)': {
      minWidth: '100%'
    },
    '& th, & td': {
      padding: '12px',
      textAlign: 'left',
      borderBottom: '1px solid var(--border-color)',
      '@media (max-width: 768px)': {
        padding: '10px',
        fontSize: '14px'
      }
    },
    '& th': {
      backgroundColor: 'var(--bg-primary)',
      fontWeight: 'bold',
      '@media (max-width: 768px)': {
        display: 'none'
      }
    },
    '& td': {
      '@media (max-width: 768px)': {
        display: 'block',
        textAlign: 'right',
        paddingLeft: '50%',
        position: 'relative',
        borderBottom: '1px solid var(--border-color)',
        '&::before': {
          content: 'attr(data-label)',
          position: 'absolute',
          left: '10px',
          width: '45%',
          textAlign: 'left',
          fontWeight: 'bold'
        }
      }
    },
    '& tr': {
      '@media (max-width: 768px)': {
        display: 'block',
        marginBottom: '15px',
        border: '1px solid var(--border-color)',
        borderRadius: '5px',
        backgroundColor: 'var(--bg-primary)'
      }
    }
  },
  editInput: {
    width: '100%',
    padding: '5px',
    border: '1px solid var(--border-color)',
    borderRadius: '3px',
    backgroundColor: 'var(--bg-primary)',
    color: 'var(--text-primary)',
    fontSize: '14px'
  },
  editSelect: {
    width: '100%',
    padding: '5px',
    border: '1px solid var(--border-color)',
    borderRadius: '3px',
    backgroundColor: 'var(--bg-primary)',
    color: 'var(--text-primary)',
    fontSize: '14px'
  },
  roleBadge: {
    padding: '3px 8px',
    borderRadius: '3px',
    backgroundColor: 'var(--accent-color)',
    color: 'white',
    fontSize: '12px',
    display: 'inline-block'
  },
  difficultyBadge: (level) => ({
    padding: '3px 8px',
    borderRadius: '3px',
    backgroundColor: level === 'beginner' ? '#4caf50' : 
                     level === 'intermediate' ? '#ff9800' : '#f44336',
    color: 'white',
    fontSize: '12px',
    display: 'inline-block'
  }),
  actions: {
    display: 'flex',
    gap: '5px',
    flexWrap: 'wrap',
    '@media (max-width: 768px)': {
      justifyContent: 'flex-end'
    }
  },
  commentCell: {
    maxWidth: '300px',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    '@media (max-width: 768px)': {
      maxWidth: '100%',
      whiteSpace: 'normal'
    }
  },
  editButton: {
    padding: '5px 10px',
    background: 'none',
    border: '1px solid #2196f3',
    color: '#2196f3',
    borderRadius: '3px',
    cursor: 'pointer',
    fontSize: '12px',
    display: 'flex',
    alignItems: 'center',
    gap: '3px',
    transition: 'all 0.3s',
    ':hover': {
      backgroundColor: '#2196f3',
      color: 'white'
    }
  },
  deleteButton: {
    padding: '5px 10px',
    background: 'none',
    border: '1px solid #f44336',
    color: '#f44336',
    borderRadius: '3px',
    cursor: 'pointer',
    fontSize: '12px',
    display: 'flex',
    alignItems: 'center',
    gap: '3px',
    transition: 'all 0.3s',
    ':hover': {
      backgroundColor: '#f44336',
      color: 'white'
    }
  },
  saveButton: {
    padding: '5px 10px',
    background: 'none',
    border: '1px solid #4caf50',
    color: '#4caf50',
    borderRadius: '3px',
    cursor: 'pointer',
    fontSize: '12px',
    display: 'flex',
    alignItems: 'center',
    gap: '3px',
    transition: 'all 0.3s',
    ':hover': {
      backgroundColor: '#4caf50',
      color: 'white'
    }
  },
  cancelButton: {
    padding: '5px 10px',
    background: 'none',
    border: '1px solid #9e9e9e',
    color: '#9e9e9e',
    borderRadius: '3px',
    cursor: 'pointer',
    fontSize: '12px',
    display: 'flex',
    alignItems: 'center',
    gap: '3px',
    transition: 'all 0.3s',
    ':hover': {
      backgroundColor: '#9e9e9e',
      color: 'white'
    }
  },
  approveButton: {
    padding: '5px 10px',
    background: 'none',
    border: '1px solid #4caf50',
    color: '#4caf50',
    borderRadius: '3px',
    cursor: 'pointer',
    fontSize: '12px',
    display: 'flex',
    alignItems: 'center',
    gap: '5px',
    transition: 'all 0.3s',
    ':hover': {
      backgroundColor: '#4caf50',
      color: 'white'
    }
  }
}

export default AdminPanel