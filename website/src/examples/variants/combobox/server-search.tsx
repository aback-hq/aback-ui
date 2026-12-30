"use client";

import { useRef, useState } from "react";

import { Combobox } from "@/components/ui/combobox";
import { Field } from "@/components/ui/field";

const cities = ["Accra", "Bergen", "Bogota", "Lisbon", "Nairobi", "Osaka", "Porto", "Quito", "Tallinn"];

// Stands in for your search endpoint, which returns the first few matches.
function findCities(query: string) {
  const matches = cities.filter((city) => city.toLowerCase().includes(query.trim().toLowerCase()));
  return matches.slice(0, 5).map((city) => ({ value: city, label: city }));
}

export function ComboboxServerSearchExample() {
  const [options, setOptions] = useState(() => findCities(""));
  const [loading, setLoading] = useState(false);
  const request = useRef<ReturnType<typeof setTimeout>>(undefined);

  function search(query: string) {
    clearTimeout(request.current);
    setLoading(true);
    request.current = setTimeout(() => {
      setOptions(findCities(query));
      setLoading(false);
    }, 500);
  }

  return (
    <Field className="w-full max-w-sm" label="Office city" description="Results load as you type.">
      <Combobox
        options={options}
        shouldFilter={false}
        loading={loading}
        loadingMessage="Searching cities"
        onSearchChange={search}
        onValueChange={() => setOptions(findCities(""))}
        placeholder="Choose a city"
      />
    </Field>
  );
}
