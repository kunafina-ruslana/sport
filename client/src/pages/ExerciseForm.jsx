import { useState } from 'react';

const ExerciseForm = ({ exercise, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    name: exercise?.name || '',
    description: exercise?.description || '',
    category: exercise?.category || 'strength',
    muscleGroup: exercise?.muscleGroup || '',
    difficulty: exercise?.difficulty || 'beginner',
    equipment: exercise?.equipment || '',
    imageUrl: exercise?.imageUrl || '',
    rutubeFullUrl: exercise?.rutubeFullUrl || '',
    rutubeStartTime: exercise?.rutubeStartTime || 0,
    rutubeEndTime: exercise?.rutubeEndTime || '',
    instructions: exercise?.instructions || '',
    commonMistakes: exercise?.commonMistakes || ''
  });

  const [validationErrors, setValidationErrors] = useState({});

  const validateRutubeUrl = (url) => {
    if (!url) return true; // Необязательное поле
    const patterns = [
      /rutube\.ru\/video\/([a-f0-9]+)/i,
      /rutube\.ru\/play\/embed\/([a-f0-9]+)/i
    ];
    return patterns.some(pattern => pattern.test(url));
  };

  const validateForm = () => {
    const errors = {};
    
    if (!formData.name.trim()) {
      errors.name = 'Название обязательно';
    }
    
    if (!formData.description.trim()) {
      errors.description = 'Описание обязательно';
    }
    
    if (formData.rutubeFullUrl && !validateRutubeUrl(formData.rutubeFullUrl)) {
      errors.rutubeFullUrl = 'Неверный формат ссылки Rutube';
    }
    
    if (formData.rutubeStartTime < 0) {
      errors.rutubeStartTime = 'Время начала не может быть отрицательным';
    }
    
    if (formData.rutubeEndTime && formData.rutubeEndTime <= formData.rutubeStartTime) {
      errors.rutubeEndTime = 'Время окончания должно быть больше времени начала';
    }
    
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateForm()) {
      onSubmit(formData);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={styles.form}>
      <h3>{exercise ? 'Редактирование упражнения' : 'Создание упражнения'}</h3>
      
      <div style={styles.formGroup}>
        <label>Название *</label>
        <input
          type="text"
          value={formData.name}
          onChange={(e) => setFormData({...formData, name: e.target.value})}
          className={validationErrors.name ? 'error-input' : ''}
        />
        {validationErrors.name && <span className="error">{validationErrors.name}</span>}
      </div>
      
      <div style={styles.formGroup}>
        <label>Описание *</label>
        <textarea
          value={formData.description}
          onChange={(e) => setFormData({...formData, description: e.target.value})}
          rows="3"
          className={validationErrors.description ? 'error-input' : ''}
        />
        {validationErrors.description && <span className="error">{validationErrors.description}</span>}
      </div>
      
      <div style={styles.formRow}>
        <div style={styles.formGroup}>
          <label>Категория</label>
          <select
            value={formData.category}
            onChange={(e) => setFormData({...formData, category: e.target.value})}
          >
            <option value="strength">Силовое</option>
            <option value="cardio">Кардио</option>
            <option value="stretching">Растяжка</option>
            <option value="other">Другое</option>
          </select>
        </div>
        
        <div style={styles.formGroup}>
          <label>Сложность</label>
          <select
            value={formData.difficulty}
            onChange={(e) => setFormData({...formData, difficulty: e.target.value})}
          >
            <option value="beginner">Новичок</option>
            <option value="intermediate">Средний</option>
            <option value="advanced">Продвинутый</option>
          </select>
        </div>
      </div>
      
      <div style={styles.formRow}>
        <div style={styles.formGroup}>
          <label>Группа мышц</label>
          <input
            type="text"
            value={formData.muscleGroup}
            onChange={(e) => setFormData({...formData, muscleGroup: e.target.value})}
            placeholder="Например: Грудь, трицепс"
          />
        </div>
        
        <div style={styles.formGroup}>
          <label>Инвентарь</label>
          <input
            type="text"
            value={formData.equipment}
            onChange={(e) => setFormData({...formData, equipment: e.target.value})}
            placeholder="Например: Гантели, штанга"
          />
        </div>
      </div>
      
      <div style={styles.formGroup}>
        <label>URL изображения</label>
        <input
          type="text"
          value={formData.imageUrl}
          onChange={(e) => setFormData({...formData, imageUrl: e.target.value})}
          placeholder="https://example.com/image.jpg"
        />
      </div>
      
      <div style={styles.rutubeSection}>
        <h4>Видео с Rutube</h4>
        
        <div style={styles.formGroup}>
          <label>Ссылка на видео Rutube</label>
          <input
            type="text"
            value={formData.rutubeFullUrl}
            onChange={(e) => setFormData({...formData, rutubeFullUrl: e.target.value})}
            placeholder="https://rutube.ru/video/..."
            className={validationErrors.rutubeFullUrl ? 'error-input' : ''}
          />
          {validationErrors.rutubeFullUrl && (
            <span className="error">{validationErrors.rutubeFullUrl}</span>
          )}
          <small style={styles.hint}>
            Пример: https://rutube.ru/video/1234567890abcdef/
          </small>
        </div>
        
        <div style={styles.formRow}>
          <div style={styles.formGroup}>
            <label>Время начала (секунды)</label>
            <input
              type="number"
              min="0"
              value={formData.rutubeStartTime}
              onChange={(e) => setFormData({...formData, rutubeStartTime: parseInt(e.target.value) || 0})}
            />
            <small style={styles.hint}>С какого момента начать видео</small>
          </div>
          
          <div style={styles.formGroup}>
            <label>Время окончания (секунды)</label>
            <input
              type="number"
              min="0"
              value={formData.rutubeEndTime}
              onChange={(e) => setFormData({...formData, rutubeEndTime: parseInt(e.target.value) || ''})}
              className={validationErrors.rutubeEndTime ? 'error-input' : ''}
            />
            {validationErrors.rutubeEndTime && (
              <span className="error">{validationErrors.rutubeEndTime}</span>
            )}
            <small style={styles.hint}>Оставьте пустым для воспроизведения до конца</small>
          </div>
        </div>
      </div>
      
      <div style={styles.formGroup}>
        <label>Инструкция по выполнению</label>
        <textarea
          value={formData.instructions}
          onChange={(e) => setFormData({...formData, instructions: e.target.value})}
          rows="4"
          placeholder="Опишите технику выполнения упражнения..."
        />
      </div>
      
      <div style={styles.formGroup}>
        <label>Частые ошибки</label>
        <textarea
          value={formData.commonMistakes}
          onChange={(e) => setFormData({...formData, commonMistakes: e.target.value})}
          rows="3"
          placeholder="Опишите частые ошибки при выполнении..."
        />
      </div>
      
      <div style={styles.formActions}>
        <button type="submit" className="btn">Сохранить</button>
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          Отмена
        </button>
      </div>
    </form>
  );
};

const styles = {
  form: {
    backgroundColor: 'var(--bg-secondary)',
    padding: '30px',
    borderRadius: '10px',
    maxWidth: '600px',
    margin: '0 auto'
  },
  formGroup: {
    marginBottom: '15px',
    '& label': {
      display: 'block',
      marginBottom: '5px',
      fontWeight: 'bold'
    },
    '& input, & select, & textarea': {
      width: '100%',
      padding: '8px',
      border: '1px solid var(--border-color)',
      borderRadius: '5px',
      backgroundColor: 'var(--bg-primary)',
      color: 'var(--text-primary)'
    }
  },
  formRow: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '15px',
    marginBottom: '15px'
  },
  rutubeSection: {
    padding: '15px',
    backgroundColor: 'var(--bg-primary)',
    borderRadius: '5px',
    marginBottom: '20px'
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
    justifyContent: 'flex-end',
    marginTop: '20px'
  }
};

export default ExerciseForm;
