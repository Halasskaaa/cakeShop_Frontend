import { useEffect, useState, type SubmitEvent } from "react";

function CakeList() {
  type CakeType = "chocolate" | "drummer" | "strawberry";

  interface ValidationError {
    message:string[]
  }

  interface Cake {
    id: number;
    name: string;
    price: number;
    meret: number;
    fajta: CakeType;
    lactoseFree: boolean;
  }

  const API = "http://localhost:3000/cakes";

  const [cakes, setCakes] = useState<Cake[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const [name, setName] = useState("");
  const [price, setPrice] = useState(0);
  const [meret, setMeret] = useState(0);
  const [fajta, setFajta] = useState<CakeType>("chocolate");
  const [lactoseFree, setLactoseFree] = useState(false);

  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");

  useEffect(() => {
    const adatLekeres = async () => {
        try {
            const response = await fetch(API);
            if (!response.ok) {
                throw new Error("Hiba történt az adatot lekérésekor!");
            }
            const data: Cake[] = await response.json();
            setCakes(data); 
        } catch (error) {
            setError(
                error instanceof Error ? error.message : "Ismeretlen hiba történt!"
            );
        } finally {
            setLoading(false);
        }
    };
    adatLekeres();
  }, []);

  if(error) {
    return <><p>{error}</p></>
  }
  if (loading) {
    return <><p>Folyamatban van az adatok letöltése</p></>
  }

  const adatFelvetel = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError("");
    setFormSuccess("");

    if (!name.trim()) {
      setFormError("A sütemény neve kötelező!");
      return;
    } //toDo: további validálások

    const newCake = {
      name: name.trim(),
      price: Number(price),
      meret: Number(meret),
      fajta,
      lactoseFree
    }
    try {
      const response = await fetch(API, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(newCake),
      })
      if (response.status===400) {
        const hibauzenet : ValidationError = await response.json();
        throw new Error(hibauzenet.message.join("; "))
      }
      if(!response.ok) {
        throw new Error("Hiba történt a torta mentésekor!")
      }
      const savedCake: Cake = await response.json();
      setCakes((elozo)=>[...elozo,savedCake])
      
      setName("");
      setPrice(0);
      setMeret(0);
      setFajta("chocolate");
      setLactoseFree(false);
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Ismeretlen hiba történt!")
    }
  }

  if (error) {
    return <>
        <p>{error}</p>
    </>
  }

  if (loading) {
    return <>
        <p>Folyamatban van az adatok betöltése...</p>
    </>
  }

  return (
    <>
      <h2>Torta felvétele</h2>
      <form onSubmit={adatFelvetel}>

        <label htmlFor="name">Add meg a torta nevét: <br /> 
          <input type="text" name="name" id="name" value={name} onChange={(e)=>setName(e.target.value)}/>
        </label><br />

        <label htmlFor="price">Add meg a torta árát: <br />
          <input type="number" name="price" id="price" value={price} onChange={(e)=>setPrice(Number(e.target.value))}/>
        </label><br />

        <label htmlFor="meret">Add meg a torta méretét: <br />
          <input type="number" name="meret" id="meret" value={meret} onChange={(e)=>setMeret(Number(e.target.value))}/>
        </label><br />

        <label htmlFor="fajta">Válaszd ki a torta fajtáját: <br />
          <select name="fajta" id="fajta" value={fajta} onChange={(e)=>{setFajta(e.target.value as CakeType)}}>
            <option value="chocolate">Csokoládé</option>
            <option value="strawberry">Eper</option>
            <option value="drummer">Dobos</option>
          </select>
        </label><br />
        
        <label htmlFor="lactoseFree"> Laktózmentes?
          <input type="checkbox" name="lactoseFree" id="lactoseFree" checked={lactoseFree} onChange={(e) => setLactoseFree(e.target.checked)}/>
        </label><br />
        <button type="submit">Sütemény felvétele</button>
      </form>

      {formError && <p>{formError}</p>}
      {formError && <p>{formSuccess}</p>}

      <h2>Torták listája</h2>
      {
        cakes.length === 0 ? (
          <p>Nincs megjeleníthető torta.</p>
        ) : (
          cakes.map((cake) => (<p>{cake.name}</p>))
        )
      }
    </>
  );
}

export default CakeList;
