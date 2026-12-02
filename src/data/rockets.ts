/* API Fetch's de la dos necesarias, para los launchers/cohetes y los Lanzamientos */
export async function CargarCohetes() {
    let Rockets = null;
    try {
      const intento = await fetch('https://ll.thespacedevs.com/2.2.0/config/launcher/?limit=15');
      if (!intento.ok) {
        throw new Error(`Error: ${intento.status}`);
      }
  
      Rockets = await intento.json();
      console.log("se pudo cargar los datos de la API - Rockets:")
      console.log(Rockets)
    } catch (error) {
      console.error("No se pudo Cargar los datos en el API: ", error);
      return null;
    }
  
    return Rockets;
  }

  export async function CargarLanzamientos() {
    let Launches = null
    try {
        const intento = await fetch(`https://ll.thespacedevs.com/2.2.0/launch/upcoming/?limit=10`)

        if (!intento.ok) {
            throw new Error(`Error: ${intento.status}`);
        }

        Launches = await intento.json()
        console.log("Se pudo cargr los datos de la API- Upcoming Launch:")
        console.log(Launches);
    } catch (error) {
        console.log("No se pudo cargar los datos en la API: ", error);
        return null
    }
    return Launches;
  }

  CargarCohetes()