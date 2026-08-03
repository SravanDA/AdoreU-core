"use client"

import { useState, useEffect } from "react"
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core"
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { GripVertical, Plus, Trash2, Save, Type, CheckSquare, AlignLeft, Calendar, Edit3, List as ListIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { toast } from "sonner"
import { listFormTemplatesAction, updateFormTemplateFieldsAction } from "@/domains/guest/actions/forms.actions"

export type FormFieldType = "text" | "textarea" | "checkbox" | "select" | "date" | "signature"

export interface FormField {
  id: string
  type: FormFieldType
  label: string
  required: boolean
  options?: string[] // For select fields
}

function SortableField({
  field,
  onUpdate,
  onRemove,
}: {
  field: FormField
  onUpdate: (id: string, updates: Partial<FormField>) => void
  onRemove: (id: string) => void
}) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: field.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  return (
    <div ref={setNodeRef} style={style} className="bg-adu-surface border border-adu-border p-4 rounded-xl mb-3 flex gap-4 group">
      <div
        {...attributes}
        {...listeners}
        className="mt-2 text-adu-text-muted hover:text-adu-text cursor-grab active:cursor-grabbing flex-shrink-0"
      >
        <GripVertical className="w-5 h-5" />
      </div>
      
      <div className="flex-1 grid gap-4">
        <div className="flex items-start justify-between gap-4">
          <div className="grid gap-2 flex-1">
            <Label>Field Label</Label>
            <Input
              value={field.label}
              onChange={(e) => onUpdate(field.id, { label: e.target.value })}
              placeholder="e.g. Any allergies?"
              className="bg-adu-background"
            />
          </div>
          <div className="grid gap-2 w-48">
            <Label>Field Type</Label>
            <Select value={field.type} onValueChange={(v) => v && onUpdate(field.id, { type: v as FormFieldType })}>
              <SelectTrigger className="bg-adu-background">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="text"><div className="flex items-center gap-2"><Type className="w-4 h-4"/> Short Text</div></SelectItem>
                <SelectItem value="textarea"><div className="flex items-center gap-2"><AlignLeft className="w-4 h-4"/> Long Text</div></SelectItem>
                <SelectItem value="select"><div className="flex items-center gap-2"><ListIcon className="w-4 h-4"/> Dropdown</div></SelectItem>
                <SelectItem value="checkbox"><div className="flex items-center gap-2"><CheckSquare className="w-4 h-4"/> Checkbox</div></SelectItem>
                <SelectItem value="date"><div className="flex items-center gap-2"><Calendar className="w-4 h-4"/> Date</div></SelectItem>
                <SelectItem value="signature"><div className="flex items-center gap-2"><Edit3 className="w-4 h-4"/> Signature</div></SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {field.type === "select" && (
          <div className="grid gap-2">
            <Label>Options (comma separated)</Label>
            <Input
              value={field.options?.join(", ") || ""}
              onChange={(e) => onUpdate(field.id, { options: e.target.value.split(",").map(s => s.trim()).filter(Boolean) })}
              placeholder="e.g. Yes, No, Not Sure"
              className="bg-adu-background"
            />
          </div>
        )}

        <div className="flex items-center justify-between pt-2 border-t border-adu-border/50">
          <div className="flex items-center gap-2">
            <Switch
              checked={field.required}
              onCheckedChange={(c) => onUpdate(field.id, { required: c })}
            />
            <Label className="cursor-pointer" onClick={() => onUpdate(field.id, { required: !field.required })}>Required field</Label>
          </div>
          <Button variant="ghost" size="icon" onClick={() => onRemove(field.id)} className="text-adu-error hover:text-adu-error hover:bg-adu-error/10">
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}

export function FormBuilderView() {
  const [templates, setTemplates] = useState<any[]>([])
  const [selectedTemplate, setSelectedTemplate] = useState<any>(null)
  const [fields, setFields] = useState<FormField[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  useEffect(() => {
    async function fetchTemplates() {
      setLoading(true)
      const res = await listFormTemplatesAction()
      if (res.success) {
        setTemplates(res.data)
        if (res.data.length > 0) {
          handleSelectTemplate(res.data[0])
        }
      }
      setLoading(false)
    }
    fetchTemplates()
  }, [])

  function handleSelectTemplate(template: any) {
    setSelectedTemplate(template)
    setFields(template.fields ? (template.fields as FormField[]) : [])
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    if (over && active.id !== over.id) {
      setFields((items) => {
        const oldIndex = items.findIndex((i) => i.id === active.id)
        const newIndex = items.findIndex((i) => i.id === over.id)
        return arrayMove(items, oldIndex, newIndex)
      })
    }
  }

  function addField() {
    const newField: FormField = {
      id: `field_${Math.random().toString(36).substr(2, 9)}`,
      type: "text",
      label: "",
      required: false,
    }
    setFields([...fields, newField])
  }

  function updateField(id: string, updates: Partial<FormField>) {
    setFields(fields.map((f) => (f.id === id ? { ...f, ...updates } : f)))
  }

  function removeField(id: string) {
    setFields(fields.filter((f) => f.id !== id))
  }

  async function handleSave() {
    if (!selectedTemplate) return
    
    // Validation
    const emptyLabels = fields.some(f => !f.label.trim())
    if (emptyLabels) {
      toast.error("Please fill in all field labels before saving.")
      return
    }

    setSaving(true)
    const res = await updateFormTemplateFieldsAction({
      templateId: selectedTemplate.id,
      fields: fields
    })
    
    if (res.success) {
      toast.success("Form template saved successfully")
      // Update local state templates list
      setTemplates(templates.map(t => t.id === selectedTemplate.id ? { ...t, fields } : t))
    } else {
      toast.error("Failed to save template")
    }
    setSaving(false)
  }

  if (loading) {
    return <div className="flex items-center justify-center h-40"><p className="text-adu-text-muted">Loading templates…</p></div>
  }

  return (
    <div className="flex-1 flex flex-col min-h-0 px-4 md:px-12 py-8 max-w-5xl mx-auto w-full">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-heading text-adu-text">Form Builder</h1>
          <p className="text-caption text-adu-text-secondary mt-1">Design custom intake and consultation forms</p>
        </div>
        <Button onClick={handleSave} disabled={saving || !selectedTemplate} className="flex items-center gap-2">
          <Save className="w-4 h-4" />
          <span>{saving ? "Saving..." : "Save Template"}</span>
        </Button>
      </div>

      <div className="grid md:grid-cols-4 gap-8">
        {/* Sidebar Templates */}
        <div className="col-span-1 space-y-4">
          <h3 className="text-[13px] font-semibold text-adu-text-secondary uppercase tracking-wider mb-4">Templates</h3>
          <div className="space-y-2">
            {templates.map(t => (
              <button
                key={t.id}
                onClick={() => handleSelectTemplate(t)}
                className={`w-full text-left px-4 py-3 rounded-xl border transition-colors ${
                  selectedTemplate?.id === t.id 
                    ? "bg-adu-surface border-adu-primary/30" 
                    : "bg-transparent border-adu-border hover:bg-adu-surface-hover"
                }`}
              >
                <div className="font-semibold text-adu-text">{t.name}</div>
                <div className="text-[12px] text-adu-text-muted mt-1">{t.category}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Builder Area */}
        <div className="col-span-3">
          {selectedTemplate ? (
            <div className="bg-adu-background rounded-2xl border border-adu-border p-6 min-h-[500px] flex flex-col">
              <div className="mb-6">
                <h2 className="text-lg font-semibold text-adu-text">{selectedTemplate.name}</h2>
                <p className="text-sm text-adu-text-muted">Drag and drop fields to arrange them in the form.</p>
              </div>

              <div className="flex-1">
                {fields.length === 0 ? (
                  <div className="h-40 flex flex-col items-center justify-center border-2 border-dashed border-adu-border rounded-xl text-center">
                    <p className="text-adu-text-muted mb-4">This form has no fields yet.</p>
                    <Button variant="outline" onClick={addField} className="flex items-center gap-2">
                      <Plus className="w-4 h-4" />
                      Add First Field
                    </Button>
                  </div>
                ) : (
                  <DndContext
                    sensors={sensors}
                    collisionDetection={closestCenter}
                    onDragEnd={handleDragEnd}
                  >
                    <SortableContext
                      items={fields.map(f => f.id)}
                      strategy={verticalListSortingStrategy}
                    >
                      <div className="space-y-4">
                        {fields.map((field) => (
                          <SortableField 
                            key={field.id} 
                            field={field} 
                            onUpdate={updateField}
                            onRemove={removeField}
                          />
                        ))}
                      </div>
                    </SortableContext>
                  </DndContext>
                )}
              </div>

              {fields.length > 0 && (
                <div className="mt-6 pt-6 border-t border-adu-border">
                  <Button variant="outline" onClick={addField} className="w-full flex items-center justify-center gap-2 border-dashed">
                    <Plus className="w-4 h-4" />
                    Add Field
                  </Button>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-adu-surface rounded-2xl border border-adu-border p-12 text-center h-[500px] flex flex-col items-center justify-center">
              <p className="text-adu-text-muted">Select a template from the sidebar to edit its fields.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
