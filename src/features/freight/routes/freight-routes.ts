import { Router } from 'express';
import { FreightController } from '../controllers/freight-controller';

export const createFreightRoutes = (
  freightController: FreightController = new FreightController()
): Router => {
  const router = Router();

  /**
   * @swagger
   * /api/freight/calculate:
   *   post:
   *     tags:
   *       - Freight
   *     summary: Calculate freight
   *     description: Calculate freight cost for a shipment
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - originZipCode
   *               - destinationZipCode
   *               - weight
   *               - freightType
   *             properties:
   *               originZipCode:
   *                 type: string
   *                 example: "01310100"
   *               destinationZipCode:
   *                 type: string
   *                 example: "20040002"
   *               weight:
   *                 type: number
   *                 example: 1.5
   *               freightType:
   *                 $ref: '#/components/schemas/FreightType'
   *     responses:
   *       200:
   *         description: Freight calculated successfully
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 success:
   *                   type: boolean
   *                 message:
   *                   type: string
   *                 data:
   *                   type: object
   *                   properties:
   *                     originZipCode:
   *                       type: string
   *                     destinationZipCode:
   *                       type: string
   *                     weight:
   *                       type: number
   *                     freightType:
   *                       $ref: '#/components/schemas/FreightType'
   *                     distance:
   *                       type: number
   *                     price:
   *                       type: number
   *                     originData:
   *                       type: object
   *                       properties:
   *                         city:
   *                           type: string
   *                         state:
   *                           type: string
   *                     destinationData:
   *                       type: object
   *                       properties:
   *                         city:
   *                           type: string
   *                         state:
   *                           type: string
   *       400:
   *         description: Validation error
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   */
  router.post('/calculate', freightController.calculateFreight.bind(freightController));

  /**
   * @swagger
   * /api/freight/types:
   *   get:
   *     tags:
   *       - Freight
   *     summary: Get freight types
   *     description: Get available freight types
   *     responses:
   *       200:
   *         description: Freight types retrieved
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 success:
   *                   type: boolean
   *                 data:
   *                   type: object
   *                   properties:
   *                     freightTypes:
   *                       type: array
   *                       items:
   *                         $ref: '#/components/schemas/FreightType'
   */
  router.get('/types', freightController.getFreightTypes.bind(freightController));

  return router;
};
