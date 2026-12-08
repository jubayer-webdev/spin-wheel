import compact from "lodash/compact";
import trim from "lodash/trim";

export const parseParticipants = (value: string): string[] => {
    return compact(value.split(/\r?\n/).map((line) => trim(line)));
};
