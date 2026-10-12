export type HolidayType = "GAZETTED" | "PUBLIC" | "OPTIONAL" | "COMPANY" ;

export interface Holiday{
    id: string;
    name: string;
    holidayDate: string;
    holidayType: HolidayType;
    description: string | null;
}

export interface HolidayInput{
    name: string;
    holidayDate: string;
    holidayType: HolidayType;
    description?: string;
}