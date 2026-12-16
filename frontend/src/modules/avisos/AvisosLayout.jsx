import React from 'react'
import NuevoAviso from './components/AvfNuevoAviso';
import TablaAvisos from './AvfTablaAvisos';
export const AvisosLayout = ({onSelectedAviso}) => {
  return (
    <div>
      <TablaAvisos
      onSelectedAviso = {onSelectedAviso}/>
    </div>
  )
}

export default AvisosLayout;