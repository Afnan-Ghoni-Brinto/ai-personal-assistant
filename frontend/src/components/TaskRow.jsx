import Icon from './Icon'

export default function TaskRow({ task, onToggle, onDelete }) {
  return (
    <li className={`task-row ${task.completed ? 'done' : ''}`}>
      <button type="button" role="checkbox" aria-checked={task.completed}
        className="tick" onClick={() => onToggle(task)}
        aria-label={task.completed ? `Mark "${task.title}" as not done` : `Mark "${task.title}" as done`}>
        {task.completed && <Icon name="check" size={14} />}
      </button>
      <span className="task-title"><mark>{task.title}</mark></span>
      <button type="button" className="icon-btn quiet" onClick={() => onDelete(task.id)} aria-label={`Delete "${task.title}"`}>
        <Icon name="trash" size={16} />
      </button>
    </li>
  )
}
