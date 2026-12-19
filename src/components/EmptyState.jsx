import { Link } from 'react-router-dom'

export function EmptyState({ icon: Icon, title, description, actionLabel, actionTo, onAction }) {
  return (
    <div className="max-w-md mx-auto py-16 px-4 text-center">
      <div className="w-14 h-14 mx-auto mb-5 rounded-full bg-frost flex items-center justify-center">
        {Icon && <Icon className="w-6 h-6 text-charcoal" strokeWidth={1.5} />}
      </div>
      <h2 className="font-serif text-3xl font-medium text-charcoal">{title}</h2>
      <p className="text-sm text-muted mt-2 leading-relaxed">{description}</p>
      <div className="mt-7">
        {actionTo ? (
          <Link
            to={actionTo}
            className="inline-flex items-center justify-center min-h-[44px] px-7 bg-charcoal text-canvas text-xs font-semibold uppercase tracking-[0.14em] hover:bg-burgundy transition-colors"
          >
            {actionLabel}
          </Link>
        ) : (
          onAction && (
            <button
              type="button"
              onClick={onAction}
              className="inline-flex items-center justify-center min-h-[44px] px-7 bg-charcoal text-canvas text-xs font-semibold uppercase tracking-[0.14em] hover:bg-burgundy transition-colors cursor-pointer"
            >
              {actionLabel}
            </button>
          )
        )}
      </div>
    </div>
  )
}
