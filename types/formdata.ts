export type FormData = {
  title: string;
  dateTime: string;
  dateTimeEnd: string;
  address: string;
  about: string;
  plan:string;
  visibility: "private" | "public";
  maxAttendees: number;
  attendeeListVisibility: "show" | "hide";
  whoCanSee: string;
};