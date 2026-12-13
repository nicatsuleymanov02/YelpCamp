import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { api } from '../lib/api'
import { destinations as localDestinations } from '../data/destinations'
import { tours as localTours } from '../data/tours'
import { hotels as localHotels } from '../data/hotels'

// Məlumatlar MongoDB-dən gəlir. Server işləmirsə, sayt pozulmasın deyə
// eyni formalı lokal demo məlumat göstərilir (fallback).

const DataContext = createContext(null)

const local = {
  destinations: localDestinations,
  tours: localTours,
  hotels: localHotels,
}

export function DataProvider({ children }) {
  const [destinations, setDestinations] = useState(localDestinations)
  const [tours, setTours] = useState(localTours)
  const [hotels, setHotels] = useState(localHotels)
  const [source, setSource] = useState('local')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const refresh = useCallback(async () => {
    setLoading(true)
    try {
      const [d, t, h] = await Promise.all([
        api.destinations.list(),
        api.tours.list(),
        api.hotels.list(),
      ])
      setDestinations(d.items?.length ? d.items : [])
      setTours(t.items?.length ? t.items : [])
      setHotels(h.items?.length ? h.items : [])
      setSource('api')
      setError(null)
    } catch (err) {
      setDestinations(local.destinations)
      setTours(local.tours)
      setHotels(local.hotels)
      setSource('local')
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  const value = useMemo(() => {
    const regions = [...new Set(destinations.map((d) => d.region))]
    return {
      destinations,
      tours,
      hotels,
      regions,
      source,
      loading,
      error,
      refresh,
      getDestination: (slug) => destinations.find((d) => d.slug === slug),
      getTour: (slug) => tours.find((t) => t.slug === slug),
      getHotel: (slug) => hotels.find((h) => h.slug === slug),
      toursForCity: (slug) => tours.filter((t) => t.citySlug === slug),
      hotelsForCity: (slug) => hotels.filter((h) => h.citySlug === slug),
    }
  }, [destinations, tours, hotels, source, loading, error, refresh])

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}

export function useData() {
  const ctx = useContext(DataContext)
  if (!ctx) throw new Error('useData DataProvider daxilində olmalıdır')
  return ctx
}
