"use client"

import { useState } from "react"
import { FileText, Plus } from "lucide-react"
import { format } from "date-fns"
import { ActionButton } from "@/components/ui/action-button"

interface Props {
  notes: any[]
  onAddNote: (content: string) => Promise<void>
}

export function ServiceNotes({ notes, onAddNote }: Props) {
  const [newNote, setNewNote] = useState("")
  const [addingNote, setAddingNote] = useState(false)

  async function handleAddNote() {
    if (!newNote.trim()) return
    setAddingNote(true)
    try {
      await onAddNote(newNote)
      setNewNote("")
    } finally {
      setAddingNote(false)
    }
  }

  return (
    <div className="bg-adu-surface border border-adu-border p-5 flex flex-col h-[350px]">
      <div className="flex items-center justify-between mb-4 shrink-0">
        <h3 className="text-body font-semibold text-adu-text flex items-center gap-2">
          <FileText className="w-4 h-4 text-adu-text-muted" /> Service Notes
        </h3>
      </div>

      <div className="flex-1 overflow-y-auto space-y-3 mb-4 pr-2 custom-scrollbar">
        {notes.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center">
            <p className="text-caption text-adu-text/30">No notes yet.</p>
            <p className="text-micro text-adu-text-muted mt-1 max-w-[200px]">Capture consultation details, client preferences, and service outcomes.</p>
          </div>
        ) : (
          notes.map((note) => (
            <div key={note.id} className="bg-adu-surface border border-adu-border p-3">
              <p className="text-caption text-adu-text whitespace-pre-wrap leading-relaxed">{note.content}</p>
              <p className="text-micro text-adu-text-muted mt-2">
                {format(new Date(note.createdAt), "MMM d, h:mm a")}
              </p>
            </div>
          ))
        )}
      </div>

      <div className="shrink-0 flex flex-col gap-2 pt-3 border-t border-adu-border">
        <textarea
          value={newNote}
          onChange={(e) => setNewNote(e.target.value)}
          placeholder="Type consultation notes or outcome details..."
          className="w-full bg-adu-background border border-adu-border p-3 text-caption text-adu-text resize-none h-[60px] placeholder:text-adu-text/30 outline-none focus:border-adu-periwinkle/50 transition-colors"
        />
        <div className="flex justify-end">
          <ActionButton
            onClick={handleAddNote}
            disabled={!newNote.trim() || addingNote}
            className="bg-adu-surface-hover hover:bg-adu-surface-hover border-0 text-micro font-medium" > {addingNote ? "Saving..." : <span className="flex items-center gap-1"><Plus className="w-3 h-3" /> Save Note</span>}
          </ActionButton>
        </div>
      </div>
    </div>
  )
}
