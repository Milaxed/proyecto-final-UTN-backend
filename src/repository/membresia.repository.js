import mongoose from "mongoose";
import EspacioTrabajo from "../models/espacioTrabajo.model.js";
import Membresia from "../models/membresias.model.js";



export async function crearMembresia (rol, id_usuario, id_espacio){
    await Membresia.create({
        rol: rol,
        fk_id_usuario: id_usuario,
        fk_id_espacio_trabajo: id_espacio
    })
}

export async function obtenerMembresiasPorEspacioTrabajo(id_espacio){

    /* 
    populate nos permite traer datos de otra coleccion
    Solo podemos aplicar populate a datos que el model hayan sido declarados como referencia. SI no son referencias NO se puede aplicar populate
    */

    const result = await Membresia
    .find({fk_id_espacio_trabajo: id_espacio})
    .populate('fk_id_usuario', 'nombre email')
    
    return result
}

export async function obtenerEspaciosPorUsuario(id_usuario){
    if (!mongoose.Types.ObjectId.isValid(id_usuario)) {
        return []
    }

    const usuarioObjectId = new mongoose.Types.ObjectId(id_usuario)

    return await Membresia.aggregate([
        {
            $match: {
                fk_id_usuario: usuarioObjectId
            }
        },
        {
            $group: {
                _id: '$fk_id_espacio_trabajo',
                rol: { $first: '$rol' }
            }
        },
        {
            $lookup: {
                from: EspacioTrabajo.collection.name,
                localField: '_id',
                foreignField: '_id',
                as: 'espacio'
            }
        },
        {
            $unwind: '$espacio'
        },
        {
            $lookup: {
                from: Membresia.collection.name,
                let: { espacioId: '$_id' },
                pipeline: [
                    {
                        $match: {
                            $expr: { $eq: ['$fk_id_espacio_trabajo', '$$espacioId'] }
                        }
                    },
                    {
                        $group: {
                            _id: '$fk_id_usuario'
                        }
                    },
                    {
                        $count: 'cantidad_miembros'
                    }
                ],
                as: 'conteo_miembros'
            }
        },
        {
            $project: {
                _id: '$espacio._id',
                titulo: '$espacio.titulo',
                descripcion: '$espacio.descripcion',
                fecha_creacion: '$espacio.fecha_creacion',
                rol: '$rol',
                cantidad_miembros: {
                    $ifNull: [
                        { $arrayElemAt: ['$conteo_miembros.cantidad_miembros', 0] },
                        0
                    ]
                }
            }
        }
    ])
}