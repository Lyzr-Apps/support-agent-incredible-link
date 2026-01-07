interface QuickReplySuggestionsProps {
  onSelect: (suggestion: string) => void
}

const SUGGESTIONS = [
  'Pricing',
  'Features',
  'How it works',
  'Contact support'
]

export default function QuickReplySuggestions({ onSelect }: QuickReplySuggestionsProps) {
  return (
    <div className="flex flex-wrap gap-2 mt-6 mb-4">
      {SUGGESTIONS.map((suggestion) => (
        <button
          key={suggestion}
          onClick={() => onSelect(suggestion)}
          className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-full text-sm font-medium transition-colors duration-200"
        >
          {suggestion}
        </button>
      ))}
    </div>
  )
}
