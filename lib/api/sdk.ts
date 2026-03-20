import { APIClient } from ".";
import { CIMAPI } from "./status";
import { UsersAPI } from "./users";
import { UDMAPI } from "./udm";
import { OAuth2API } from "./oauth";
import { DISCORDAPI } from "./discord";
import { DatabaseAPI } from "./database";

//const spiClient = new APIClient("http://api.spseplzen.cz:3000/api/v1")
const spiClient = new APIClient("https://api3000.spseplzen.cz/api/v1")
//const spiClient = new APIClient("http://10.15.1.103:3001/api/v1")
const apiClient = new APIClient("http://localhost:3000/api")

export const spi = {
    cim: new CIMAPI(spiClient),
    users: new UsersAPI(spiClient),
    udm: new UDMAPI(spiClient),
    oauth: new OAuth2API(spiClient),
    discord: new DISCORDAPI(spiClient),
    db: new DatabaseAPI(spiClient),
}

export const api = {
    // Local API endpoints if needed
}