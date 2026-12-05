import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  InputAdornment,
  TextField,
} from "@mui/material";
import { useState } from "react";
import { TrashIcon } from "../../components/icons";

/** Yellow field of the class comment, matching its badges. */
const CLASS_FIELD = {
  "& .MuiInputBase-root": { backgroundColor: "var(--color-note-100)" },
};

type CommentDialogProps = {
  studentName: string;
  /** The lesson's comment; without one the dialog edits only the class comment. */
  lessonComment?: string;
  /** The comment on the student in the class, shown in every lesson. */
  classComment: string;
  /** Saves the lesson's comment, `null` removes it; only called if it changed. */
  onSaveLesson?: (comment: string | null) => Promise<void>;
  /** Saves the class comment, `null` removes it; only called if it changed. */
  onSaveClass: (comment: string | null) => Promise<void>;
  onClose: () => void;
};

/** Empty text is no comment. */
const toComment = (text: string) => text.trim() || null;

/**
 * Dialog for the comments of a student: the one of the current lesson and, in yellow, the one in
 * the class. Mount it only while open.
 */
export function CommentDialog({
  studentName,
  lessonComment,
  classComment,
  onSaveLesson,
  onSaveClass,
  onClose,
}: CommentDialogProps) {
  const withLesson = lessonComment != null;
  const [lessonText, setLessonText] = useState(lessonComment ?? "");
  const [classText, setClassText] = useState(classComment);

  /** Saves what changed, the lesson's comment first. */
  const save = async (lesson: string, inClass: string) => {
    onClose();
    if (withLesson && toComment(lesson) != toComment(lessonComment ?? ""))
      await onSaveLesson?.(toComment(lesson));
    if (toComment(inClass) != toComment(classComment))
      await onSaveClass(toComment(inClass));
  };

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Kommentar zu {studentName}</DialogTitle>
      <DialogContent className="flex flex-col gap-2">
        {withLesson && (
          <TextField
            autoFocus
            multiline
            minRows={3}
            fullWidth
            margin="dense"
            label="Diese Stunde"
            value={lessonText}
            onChange={(event) => setLessonText(event.target.value)}
          />
        )}
        <TextField
          autoFocus={!withLesson}
          multiline
          minRows={withLesson ? 2 : 3}
          fullWidth
          margin="dense"
          label="Alle Stunden der Klasse"
          helperText="Steht in jeder Stunde dieser Klasse."
          value={classText}
          onChange={(event) => setClassText(event.target.value)}
          sx={CLASS_FIELD}
          slotProps={{
            input: {
              endAdornment: classComment && (
                <InputAdornment position="end" className="self-start">
                  <IconButton
                    color="error"
                    size="small"
                    aria-label="Kommentar für alle Stunden löschen"
                    data-help="Löscht den Kommentar für alle Stunden der Klasse; der Kommentar der Stunde bleibt."
                    // Keeps what was typed for the lesson
                    onClick={() => void save(lessonText, "")}
                  >
                    <TrashIcon size={18} />
                  </IconButton>
                </InputAdornment>
              ),
            },
          }}
        />
      </DialogContent>
      <DialogActions>
        {lessonComment && (
          <Button
            color="error"
            // Only the lesson's comment; the class comment has its own button
            onClick={() => void save("", classText)}
            sx={{ mr: "auto" }}
          >
            Löschen
          </Button>
        )}
        <Button onClick={onClose}>Abbrechen</Button>
        <Button
          variant="contained"
          onClick={() => void save(lessonText, classText)}
        >
          Speichern
        </Button>
      </DialogActions>
    </Dialog>
  );
}
