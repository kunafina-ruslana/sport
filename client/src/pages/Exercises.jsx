import { useState, useEffect } from 'react';
import axios from 'axios';
import RutubePlayer from '../components/RutubePlayer';

const Exercises = () => {
  const [exercises, setExercises] = useState([]);
  const [selectedExercise, setSelectedExercise] = useState(null);
  const [filters, setFilters] = useState({
    muscleGroup: '',
    difficulty: '',
    category: '',
    equipment: ''
  });
  const [currentVideoTime, setCurrentVideoTime] = useState(0);

  useEffect(() => {
    fetchExercises();
  }, [filters]);

  const fetchExercises = async () => {
    try {
      const params = new URLSearchParams(filters);
      const response = await axios.get(`/api/exercises?${params}`);
      setExercises(response.data);
    } catch (error) {
      console.error('Error fetching exercises:', error);
    }
  };

  const handleVideoTimeUpdate = (time) => {
    setCurrentVideoTime(time);
  };

  const handleVideoEnded = () => {
    console.log('Video ended');
  };

  // Функция для форматирования времени (секунды -> MM:SS)
  const formatTime = (seconds) => {
    if (!seconds) return '00:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="container" style={styles.container}>
      <h1 style={styles.title}>Упражнения</h1>
      
      <div style={styles.filters}>
        <select
          value={filters.muscleGroup}
          onChange={(e) => setFilters({...filters, muscleGroup: e.target.value})}
          style={styles.filterSelect}
        >
          <option value="">Все группы мышц</option>
          <option value="chest">Грудь</option>
          <option value="back">Спина</option>
          <option value="legs">Ноги</option>
          <option value="shoulders">Плечи</option>
          <option value="arms">Руки</option>
          <option value="abs">Пресс</option>
        </select>
        
        <select
          value={filters.difficulty}
          onChange={(e) => setFilters({...filters, difficulty: e.target.value})}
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
          <option value="">Все типы</option>
          <option value="strength">Силовые</option>
          <option value="cardio">Кардио</option>
          <option value="stretching">Растяжка</option>
          <option value="other">Другое</option>
        </select>
        
        <select
          value={filters.equipment}
          onChange={(e) => setFilters({...filters, equipment: e.target.value})}
          style={styles.filterSelect}
        >
          <option value="">Без инвентаря</option>
          <option value="dumbbells">Гантели</option>
          <option value="barbell">Штанга</option>
          <option value="kettlebell">Гиря</option>
          <option value="band">Резинка</option>
        </select>
      </div>
      
      <div style={styles.exercisesGrid}>
        {exercises.map(exercise => (
          <div 
            key={exercise.id} 
            style={styles.exerciseCard}
            onClick={() => setSelectedExercise(exercise)}
          >
            <img 
              src={exercise.imageUrl || 'https://via.placeholder.com/300x200'} 
              alt={exercise.name}
              style={styles.exerciseImage}
            />
            <h3>{exercise.name}</h3>
            <p>{exercise.category}</p>
            {exercise.rutubeVideoId && (
              <div style={styles.videoBadge}>
                <span>🎥 Видео на Rutube</span>
                {exercise.rutubeStartTime > 0 && (
                  <span style={styles.timeBadge}>
                    Старт: {formatTime(exercise.rutubeStartTime)}
                  </span>
                )}
                {exercise.rutubeEndTime && (
                  <span style={styles.timeBadge}>
                    Конец: {formatTime(exercise.rutubeEndTime)}
                  </span>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
      
      {selectedExercise && (
        <div style={styles.modal} onClick={() => setSelectedExercise(null)}>
          <div style={styles.modalContent} onClick={e => e.stopPropagation()}>
            <h2>{selectedExercise.name}</h2>
            
            {selectedExercise.rutubeVideoId ? (
              <div style={styles.videoSection}>
                <RutubePlayer
                  videoId={selectedExercise.rutubeVideoId}
                  startTime={selectedExercise.rutubeStartTime || 0}
                  endTime={selectedExercise.rutubeEndTime}
                  onTimeUpdate={handleVideoTimeUpdate}
                  onEnded={handleVideoEnded}
                />
                <div style={styles.videoInfo}>
                  <p>Видео с Rutube</p>
                  {selectedExercise.rutubeStartTime > 0 && (
                    <p>Начало: {formatTime(selectedExercise.rutubeStartTime)}</p>
                  )}
                  {selectedExercise.rutubeEndTime && (
                    <p>Конец: {formatTime(selectedExercise.rutubeEndTime)}</p>
                  )}
                  <a 
                    href={selectedExercise.rutubeFullUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    style={styles.rutubeLink}
                  >
                    Смотреть на Rutube
                  </a>
                </div>
              </div>
            ) : (
              <div style={styles.noVideo}>Видео не доступно</div>
            )}
            
            <div style={styles.modalSection}>
              <h3>Описание</h3>
              <p>{selectedExercise.description}</p>
            </div>
            
            <div style={styles.modalSection}>
              <h3>Задействованные мышцы</h3>
              <p>{selectedExercise.muscleGroup}</p>
            </div>
            
            <div style={styles.modalSection}>
              <h3>Инструкция</h3>
              <p>{selectedExercise.instructions}</p>
            </div>
            
            {selectedExercise.commonMistakes && (
              <div style={styles.modalSection}>
                <h3>Частые ошибки</h3>
                <p>{selectedExercise.commonMistakes}</p>
              </div>
            )}
            
            <button 
              onClick={() => setSelectedExercise(null)}
              className="btn"
              style={styles.closeButton}
            >
              Закрыть
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

const styles = {
  container: {
    padding: '20px 0'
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
  filterSelect: {
    width: '200px',
    padding: '10px',
    border: '1px solid var(--border-color)',
    borderRadius: '5px',
    backgroundColor: 'var(--bg-primary)',
    color: 'var(--text-primary)'
  },
  exercisesGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
    gap: '20px'
  },
  exerciseCard: {
    backgroundColor: 'var(--bg-secondary)',
    borderRadius: '10px',
    overflow: 'hidden',
    cursor: 'pointer',
    transition: 'transform 0.3s',
    ':hover': {
      transform: 'scale(1.05)'
    }
  },
  exerciseImage: {
    width: '100%',
    height: '150px',
    objectFit: 'cover'
  },
  videoBadge: {
    padding: '8px 12px',
    backgroundColor: 'rgba(0,0,0,0.05)',
    fontSize: '12px',
    display: 'flex',
    flexDirection: 'column',
    gap: '4px'
  },
  timeBadge: {
    fontSize: '11px',
    color: 'var(--accent-color)',
    fontWeight: 'bold'
  },
  modal: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.8)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
    padding: '20px'
  },
  modalContent: {
    backgroundColor: 'var(--bg-primary)',
    borderRadius: '10px',
    padding: '30px',
    maxWidth: '800px',
    maxHeight: '90vh',
    overflowY: 'auto',
    width: '100%'
  },
  videoSection: {
    marginBottom: '20px'
  },
  videoInfo: {
    marginTop: '10px',
    padding: '10px',
    backgroundColor: 'var(--bg-secondary)',
    borderRadius: '5px',
    fontSize: '14px'
  },
  rutubeLink: {
    display: 'inline-block',
    marginTop: '8px',
    color: 'var(--accent-color)',
    textDecoration: 'none',
    ':hover': {
      textDecoration: 'underline'
    }
  },
  noVideo: {
    padding: '40px',
    textAlign: 'center',
    backgroundColor: 'var(--bg-secondary)',
    borderRadius: '5px',
    marginBottom: '20px'
  },
  modalSection: {
    marginBottom: '20px'
  },
  closeButton: {
    width: '100%'
  }
};

export default Exercises;