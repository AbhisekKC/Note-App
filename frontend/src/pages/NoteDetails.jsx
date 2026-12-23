import { useEffect, useState, useRef } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { noteApi } from "../api/axios";
import { ArrowLeft, Calendar, Trash2, Copy, Check, Pencil, X, Save, Loader  } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const NoteDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const {state} = useLocation();
  const [note, setNote] = useState(state?.note || null);
  const [loading, setLoading] = useState(!state?.note); // Only set loading to true if note is not passed via state
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  // Inline editing state
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editContent, setEditContent] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const textareaRef = useRef(null);

  useEffect(() => {
    const fetchNote = async () => {
      try {
        const res = await noteApi.get(`/${id}`);
        const fetchedNote = res.data.note;
        setNote(fetchedNote);
        setEditTitle(fetchedNote.title || "");
        setEditContent(fetchedNote.content || "");
      } catch (err) {
        setError("Could not load this note.");
        console.error(err);
      } finally {
        setTimeout(() => setLoading(false), 1000); // Simulate loading delay for better UX
      }
    };

    fetchNote();
  }, [id]);

  // Dynamic browser tab title
  useEffect(() => {
    if (note?.title) {
      document.title = `${note.title} | NotesApp`;
    } else {
      document.title = "NotesApp";
    }

    return () => {
      document.title = "NotesApp";
    };
  }, [note]);

  // Auto-resize textarea height to fit content cleanly without inner scrollbars
  useEffect(() => {
    if (isEditing && textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [isEditing, editContent]);

  const handleStartEdit = () => {
    setEditTitle(note.title || "");
    setEditContent(note.content || "");
    setIsEditing(true);
    setTimeout(() => {
      if (textareaRef.current) {
        textareaRef.current.focus();
        // Place cursor at the end of the text
        const len = textareaRef.current.value.length;
        textareaRef.current.setSelectionRange(len, len);
      }
    }, 0);
  };

  const handleCancelEdit = () => {
    setEditTitle(note.title || "");
    setEditContent(note.content || "");
    setIsEditing(false);
  };

  const handleSaveEdit = async () => {
    if (!editTitle.trim() || !editContent.trim()) {
      toast.error("Title and note content cannot be empty.");
      return;
    }

    try {
      setIsSaving(true);
      const res = await noteApi.put(`update/${note._id || note.id}`, {
        title: editTitle.trim(),
        content: editContent,
      });

      const updatedNote = res.data.note || {
        ...note,
        title: editTitle.trim(),
        content: editContent,
        updatedAt: new Date().toISOString(),
      };

      setNote(updatedNote);
      setIsEditing(false);
      toast.success("Note updated!");
    } catch (err) {
      console.error(err);
      toast.error("Failed to save changes.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleCopy = () => {
    if (!note?.content) return;
    navigator.clipboard.writeText(`${note.title}\n\n${note.content}`);
    setCopied(true);
    toast.success("Note copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDelete = async () => {
    try {
      await noteApi.delete(`/${note._id || note.id}`);
      toast.success("Note deleted.");
      navigate("/to-notes");
    } catch (err) {
      console.error(err);
      toast.error("Failed to delete note.");
    }
  };
  // for auto bullet point in textarea

    const BULLET = '\u2022'; // Unicode for bullet point
    const handleKeyDown = (e) => {
        if (e.key !== 'Enter') return;
        e.preventDefault();

        const { selectionStart: start, selectionEnd: end, value } = e.target;
        const lineStart = value.lastIndexOf('\n', start - 1) + 1;
        const currentLine = value.slice(lineStart, start);
        const isEmptyBullet = currentLine === BULLET || currentLine === `${BULLET} `;

        const replaceStart = isEmptyBullet ? lineStart : start;
        const insertText = isEmptyBullet ? '\n' : `\n${BULLET} `;

        e.target.setRangeText(insertText, replaceStart, end, 'end');
    };

  if (loading) {
    return (
      <h1 className="min-h-screen flex items-center justify-center text-6xl font-bold">
        <Loader className="h-10 w-10 animate-spin" />
        <span className="ml-2">Loading note...</span>
      </h1>
    );
  }

  if (error || !note) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-slate-50 dark:bg-slate-950 dark:text-white">
        <p className="text-rose-500 font-medium">{error || "Note not found."}</p>
        <Button
          type="button"
          onClick={() => navigate("/to-notes")}
          className="bg-green-600 hover:bg-green-700 text-white"
        >
          Back to Notes
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full  py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto bg-white  border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm p-6 sm:p-10">
        
        {/* Top Bar: Back Button & Quick Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <button
            type="button"
            onClick={() => navigate("/to-notes")}
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-green-600 dark:hover:text-green-400 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Notes
          </button>

          <div className="flex items-center gap-2">
            {isEditing ? (
              <>
                <Button
                  type="button"
                  onClick={handleCancelEdit}
                  disabled={isSaving}
                  className="bg-white text-slate-700 hover:bg-white dark:bg-slate-800 dark:text-slate-200  shadow-none text-xs"
                >
                  <X className="h-4 w-4 mr-1" /> Cancel
                </Button>
                <Button
                  type="button"
                  onClick={handleSaveEdit}
                  disabled={isSaving}
                  className="bg-green-600 text-white hover:bg-green-700 shadow-none text-xs"
                >
                  <Save className="h-4 w-4 mr-1" /> {isSaving ? "Saving..." : "Save"}
                </Button>
              </>
            ) : (
              <>
                <Button
                  title="Edit this note"
                  type="button"
                  onClick={handleStartEdit}
                  className="bg-green-50 text-green-700 hover:bg-green-100  dark:text-green-400  shadow-none text-xs"
                >
                  <Pencil className="h-4 w-4 mr-1" /> Edit
                </Button>

                <Button
                  title="Copy note title and content to clipboard"
                  type="button"
                  onClick={handleCopy}
                  className="bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 shadow-none text-xs"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4 mr-1 text-green-600" /> Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4 mr-1" /> Copy
                    </>
                  )}
                </Button>

                <Button
                  title="Delete note permanently"
                  type="button"
                  onClick={handleDelete}
                  className="bg-rose-50 text-rose-700 hover:bg-rose-100 dark:bg-rose-950/50 dark:text-rose-400 dark:hover:bg-rose-900/60 shadow-none text-xs"
                >
                  <Trash2 className="h-4 w-4 mr-1" /> Delete
                </Button>
              </>
            )}
          </div>
        </div>

        {/* Title: Inline Input when editing, H1 when viewing */}
        {isEditing ? (
          <input
            type="text"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            placeholder="Note title..."
            className="w-full text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white bg-slate-50 dark:bg-slate-800/70 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2 mb-3 focus:outline-none focus:ring-2 focus:ring-green-500"
          />
        ) : (
          <h1
            onDoubleClick={handleStartEdit}
            title="Double-click to edit"
            className="text-2xl sm:text-3xl font-bold text-slate-900  tracking-tight leading-snug wrap-break-word mb-3 cursor-text"
          >
            {note.title}
          </h1>
        )}

        {/* Timestamps */}
        <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-slate-500 dark:text-slate-600 mb-6 pb-6 border-b border-slate-200 dark:border-slate-800">
          {note.createdAt && (
            <div className="flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-green-600" />
              <span>
                Created{" "}
                {new Date(note.createdAt).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })}
              </span>
            </div>
          )}
          {note.updatedAt && (
            <div className="flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-slate-400" />
              <span>
                Updated{" "}
                {new Date(note.updatedAt).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })}
              </span>
            </div>
          )}
        </div>

        {/* ✨ Your Notes Box: Inline Textarea when editing, Paragraph when viewing */}
        <div
          onDoubleClick={!isEditing ? handleStartEdit : undefined}
          className={`text-slate-700 max-h-3xl border rounded-xl border-indigo-100 dark:border-slate-800 border-l-4 border-l-green-500 leading-relaxed p-4 sm:p-5 bg-slate-50/50  transition-all ${
            isEditing ? "ring-2 ring-green-500/40 bg-white dark:bg-slate-800/80" : ""
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="block text-sm font-bold uppercase tracking-wider text-green-600 dark:text-green-400">
              {isEditing ? "✏️ Editing note" : "✨ Your notes"}
            </span>
            {!isEditing && (
              <span className="text-[11px] text-slate-400 dark:text-slate-500">
                Double-click text to edit
              </span>
            )}
          </div>

          {isEditing ? (
            <textarea
              ref={textareaRef}
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              placeholder="Write your note here..."
              rows={6}
              className="w-full bg-transparent text-slate-800 dark:text-slate-100 text-base leading-relaxed resize-none focus:outline-none"
              onKeyDown={handleKeyDown}
            />
          ) : (
            <p className="whitespace-pre-wrap wrap-break-word text-base cursor-text">
              {note.content}
            </p>
          )}
        </div>

        {/* Bottom Save/Cancel bar for long notes so you don't have to scroll back up */}
        {isEditing && (
          <div className="flex justify-end gap-2 mt-4">
            <Button
              type="button"
              onClick={handleCancelEdit}
              disabled={isSaving}
              className="bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 shadow-none"
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleSaveEdit}
              disabled={isSaving}
              className="bg-green-600 text-white hover:bg-green-700 shadow-none"
            >
              {isSaving ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        )}

        {/* ✨ AI Summary Callout Box */}
        {note.summary && note.summary.trim() !== "" && (
          <div className="mt-5 p-4 sm:p-5 border border-indigo-100 dark:border-indigo-900/50 border-l-4 border-l-indigo-500 rounded-xl bg-indigo-50/30 dark:bg-indigo-950/30">
            <span className="block text-sm font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-2">
              ✨ AI Summary
            </span>
            <p className="text-sm sm:text-base text-slate-700  leading-relaxed whitespace-pre-line">
              {note.summary}
            </p>
          </div>
        )}

        {/* 🏷️ AI Tags Pill List */}
        {Array.isArray(note.tags) && note.tags.flat(Infinity).length > 0 && (
          <div className="flex flex-wrap gap-2 mt-6 pt-5 border-t border-slate-100 dark:border-slate-800">
            {note.tags
              .flat(Infinity)
              .filter((tag) => typeof tag === "string" && tag.trim() !== "")
              .map((tag, index) => (
                <span
                  key={index}
                  className="px-3 py-1 text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-indigo-700 border border-slate-200 dark:border-slate-700 rounded-full"
                >
                  #{tag.toLowerCase()}
                </span>
              ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default NoteDetails;
