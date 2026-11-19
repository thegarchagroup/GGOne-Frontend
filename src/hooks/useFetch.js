import { useCallback, useEffect, useRef, useState } from 'react'
import { errorMessage } from '../utils/helpers'

/** Runs an async loader and tracks loading / error / data. `deps` re-run it. */
export function useFetch(loader, deps = []) {
  const [state, setState] = useState({ data: null, loading: true, error: null })
  const loaderRef = useRef(loader)
  loaderRef.current = loader

  const reload = useCallback(async () => {
    setState((s) => ({ ...s, loading: true, error: null }))
    try {
      const data = await loaderRef.current()
      setState({ data, loading: false, error: null })
    } catch (err) {
      setState({ data: null, loading: false, error: errorMessage(err), status: err?.response?.status })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  useEffect(() => {
    reload()
  }, [reload])

  return { ...state, reload }
}
