import { createFileRoute, Link } from '@tanstack/react-router'

export const Route = createFileRoute('/faq')({
  component: () => (
    <div className="text-center py-20">
      <Link to="/" className="text-emerald-400 hover:underline">← Back to Events</Link>
    </div>
  ),
})
