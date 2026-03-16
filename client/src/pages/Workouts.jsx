import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import axios from 'axios'
import toast from 'react-hot-toast'
import { FaHeart, FaRegHeart } from 'react-icons/fa'

const Workouts = () => {
  const { user } = useAuth()
  const [workouts, setWorkouts] = useState([])
  const [favorites, setFavorites] = useState([])
  const [loading, setLoading] = useState(false)
  const [filters, setFilters] = useState({
    level: '',
    category: '',
    search: ''
  })
  const [selectedWorkout, setSelectedWorkout] = useState(null)
  const [currentExercise, setCurrentExercise] = useState(0)
  const [restTime, setRestTime] = useState(30)
  const [isResting, setIsResting] = useState(false)
  const [timer, setTimer] = useState(null)

  useEffect(() => {
    fetchWorkouts()
  }, [filters])

  useEffect(() => {
    if (user) {
      fetchFavorites()
    }
  }, [user])

  const fetchWorkouts = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      if (filters.level) params.append('level', filters.level)
      if (filters.category) params.append('category', filters.category)
      if (filters.search) params.append('search', filters.search)
      
      const response = await axios.get(`/api/workouts?${params}`)
      setWorkouts(response.data)
    } catch (error) {
      console.error('Error fetching workouts:', error)
      toast.error('Ошибка загрузки тренировок')
    } finally {
      setLoading(false)
    }
  }

  const fetchFavorites = async () => {
    try {
      const response = await axios.get('/api/users/favorites')
      // response.data уже содержит массив тренировок
      setFavorites(response.data.map(w => w.id))
    } catch (error) {
      console.error('Error fetching favorites:', error)
      toast.error('Ошибка загрузки избранного')
    }
  }

  const toggleFavorite = async (workoutId) => {
    if (!user) {
      toast.error('Необходимо авторизоваться')
      return
    }

    try {
      if (favorites.includes(workoutId)) {
        await axios.delete(`/api/users/favorites/${workoutId}`)
        setFavorites(favorites.filter(id => id !== workoutId))
        toast.success('Удалено из избранного')
      } else {
        await axios.post(`/api/users/favorites/${workoutId}`)
        setFavorites([...favorites, workoutId])
        toast.success('Добавлено в избранное')
      }
    } catch (error) {
      console.error('Error toggling favorite:', error)
      toast.error(error.response?.data?.message || 'Ошибка')
    }
  }

  const startWorkout = (workout) => {
    setSelectedWorkout(workout)
    setCurrentExercise(0)
    setIsResting(false)
    if (timer) clearInterval(timer)
  }

  const startRest = () => {
    setIsResting(true)
    setRestTime(30)
    const interval = setInterval(() => {
      setRestTime(prev => {
        if (prev <= 1) {
          clearInterval(interval)
          nextExercise()
          return 0
        }
        return prev - 1
      })
    }, 1000)
    setTimer(interval)
  }

  const nextExercise = () => {
    if (timer) clearInterval(timer)
    if (selectedWorkout.exercises && currentExercise < selectedWorkout.exercises.length - 1) {
      setCurrentExercise(currentExercise + 1)
      setIsResting(false)
    } else {
      completeWorkout()
    }
  }

  const completeWorkout = async () => {
    if (user) {
      try {
        await axios.put(`/api/workouts/${selectedWorkout.id}/complete`, {
          duration: selectedWorkout.duration,
          caloriesBurned: Math.round(selectedWorkout.duration * 5)
        })
        toast.success('Тренировка завершена!')
      } catch (error) {
        console.error('Error completing workout:', error)
      }
    }
    setSelectedWorkout(null)
    if (timer) clearInterval(timer)
  }

  if (selectedWorkout) {
    const exercises = selectedWorkout.exercises || []
    const exercise = exercises[currentExercise]
    const workoutExercise = selectedWorkout.WorkoutExercises?.find(
      we => we.exerciseId === exercise?.id
    )

    return (
      <div className="container" style={styles.workoutPlayer}>
        <h2>{selectedWorkout.name}</h2>
        
        {isResting ? (
          <div style={styles.restScreen}>
            <h3>Отдых</h3>
            <div style={styles.timer}>{restTime} сек</div>
            <button onClick={nextExercise} className="btn">
              Пропустить
            </button>
          </div>
        ) : (
          <div style={styles.exerciseScreen}>
            {exercise && (
              <>
                <h3>{exercise.name}</h3>
                {workoutExercise && (
                  <p>{workoutExercise.sets} x {workoutExercise.reps}</p>
                )}
                {exercise.videoUrl && (
                  <video src={exercise.videoUrl} controls style={styles.video} />
                )}
                <div style={styles.exerciseControls}>
                  <button onClick={startRest} className="btn">
                    Завершить подход
                  </button>
                  {currentExercise < exercises.length - 1 ? (
                    <button onClick={nextExercise} className="btn btn-secondary">
                      Следующее упражнение
                    </button>
                  ) : (
                    <button onClick={completeWorkout} className="btn">
                      Завершить тренировку
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="container" style={styles.container}>
      <h1 style={styles.title}>Тренировки</h1>
      
      <div style={styles.filters}>
        <input
          type="text"
          placeholder="Поиск..."
          value={filters.search}
          onChange={(e) => setFilters({...filters, search: e.target.value})}
          style={styles.searchInput}
        />
        
        <select
          value={filters.level}
          onChange={(e) => setFilters({...filters, level: e.target.value})}
          style={styles.filterSelect}
        >
          <option value="">Все уровни</option>
          <option value="beginner">Новичок</option>
          <option value="intermediate">Средний</option>
          <option value="advanced">Продвинутый</option>
        </select>
        
        <select
          value={filters.category}
          onChange={(e) => setFilters({...filters, category: e.target.value})}
          style={styles.filterSelect}
        >
          <option value="">Все категории</option>
          <option value="strength">Силовая</option>
          <option value="cardio">Кардио</option>
          <option value="stretching">Растяжка</option>
        </select>
      </div>
      
      {loading ? (
        <div style={styles.loading}>Загрузка...</div>
      ) : (
        <div style={styles.workoutsGrid}>
          {workouts.map(workout => (
            <div key={workout.id} style={styles.workoutCard}>
              <div style={styles.cardHeader}>
                <img 
                  src={workout.imageUrl || 'https://via.placeholder.com/300x200'} 
                  alt={workout.name}
                  style={styles.workoutImage}
                />
                <button 
                  onClick={() => toggleFavorite(workout.id)}
                  style={styles.favoriteButton}
                >
                  {favorites.includes(workout.id) ? (
                    <FaHeart color="red" size={24} />
                  ) : (
                    <FaRegHeart size={24} />
                  )}
                </button>
              </div>
              
              <div style={styles.cardContent}>
                <h3>{workout.name}</h3>
                <p>{workout.description}</p>
                
                <div style={styles.workoutMeta}>
                  <span>{workout.duration} мин</span>
                  <span>{workout.level === 'beginner' ? 'Новичок' : workout.level === 'intermediate' ? 'Средний' : 'Продвинутый'}</span>
                  <span>{workout.exercises?.length || 0} упр</span>
                </div>
                
                <button 
                  onClick={() => startWorkout(workout)}
                  className="btn"
                  style={styles.startButton}
                >
                  Начать
                </button>
              </div>
            </div>
          ))}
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
  filters: {
    display: 'flex',
    gap: '15px',
    marginBottom: '30px',
    flexWrap: 'wrap'
  },
  searchInput: {
    flex: 1,
    minWidth: '200px',
    padding: '10px',
    border: '1px solid var(--border-color)',
    borderRadius: '5px',
    backgroundColor: 'var(--bg-primary)',
    color: 'var(--text-primary)'
  },
  filterSelect: {
    width: '200px',
    padding: '10px',
    border: '1px solid var(--border-color)',
    borderRadius: '5px',
    backgroundColor: 'var(--bg-primary)',
    color: 'var(--text-primary)'
  },
  loading: {
    textAlign: 'center',
    padding: '50px',
    fontSize: '18px',
    color: 'var(--text-primary)'
  },
  workoutsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: '30px'
  },
  workoutCard: {
    backgroundColor: 'var(--bg-secondary)',
    borderRadius: '10px',
    overflow: 'hidden'
  },
  cardHeader: {
    position: 'relative'
  },
  workoutImage: {
    width: '100%',
    height: '250px',
    objectFit: 'cover'
  },
  favoriteButton: {
    position: 'absolute',
    top: '10px',
    right: '10px',
    background: 'white',
    border: 'none',
    borderRadius: '50%',
    width: '40px',
    height: '40px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    boxShadow: '0 2px 5px rgba(0,0,0,0.2)'
  },
  cardContent: {
    padding: '20px'
  },
  workoutMeta: {
    display: 'flex',
    gap: '15px',
    margin: '15px 0',
    fontSize: '14px',
    color: 'var(--text-primary)',
    opacity: 0.8
  },
  startButton: {
    width: '100%'
  },
  workoutPlayer: {
    padding: '20px 0'
  },
  restScreen: {
    textAlign: 'center',
    padding: '50px'
  },
  timer: {
    fontSize: '72px',
    margin: '30px 0'
  },
  exerciseScreen: {
    textAlign: 'center'
  },
  video: {
    width: '100%',
    maxWidth: '800px',
    margin: '20px 0'
  },
  exerciseControls: {
    display: 'flex',
    gap: '15px',
    justifyContent: 'center',
    marginTop: '20px'
  }
}

export default Workouts