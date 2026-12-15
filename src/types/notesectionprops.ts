import { NoteSection as NoteSectionModel } from "@/models";
import { Note } from "@/models/note";

type NoteSectionProps = {
  section: NoteSectionModel;
  showDivider: boolean;
  onOpenMenu: (note: Note) => void;
  onOpenNote: (note: Note) => void;

};
export default NoteSectionProps;