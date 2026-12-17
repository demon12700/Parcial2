export interface MissionAssignment {
    id: string;
    rocketId: number;
    rocketName: string;
    missionName: string;
    orbitalDestination: string;
    payloadKg: number;
    launchDate: string;
    createdAt: string;
  }
  
  export interface NewMissionInput {
    missionName: string;
    orbitalDestination: string;
    payloadKg: number;
    launchDate: string;
  }